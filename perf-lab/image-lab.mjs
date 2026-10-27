/* Image pipeline audit: the storefront ships `sizes` on every product image but
 * no `srcSet`, so the browser has no candidate list to pick from and downloads
 * the full-size original for every card. This measures what that costs.
 *
 * Usage: LAB_URL=http://127.0.0.1:4180 node perf-lab/image-lab.mjs
 */
import { chromium } from 'playwright'
import fs from 'node:fs'
import path from 'node:path'

const BASE = process.env.LAB_URL || 'http://127.0.0.1:4180'
const OUT = path.resolve('perf-lab/out')
fs.mkdirSync(OUT, { recursive: true })

const SCENARIOS = [
  { name: 'mobile-390', viewport: { width: 390, height: 844 }, dpr: 3, mobile: true },
  { name: 'desktop-1440', viewport: { width: 1440, height: 900 }, dpr: 1, mobile: false },
]

const PAGES = [
  { name: 'home', url: '/' },
  { name: 'collection', url: '/collection' },
  { name: 'offers', url: '/offers' },
]

const UA_M = 'Mozilla/5.0 (Linux; Android 12; Pixel 5) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Mobile Safari/537.36'
const UA_D = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36'

const browser = await chromium.launch()
const report = {}

for (const sc of SCENARIOS) {
  for (const pg of PAGES) {
    const context = await browser.newContext({
      viewport: sc.viewport, deviceScaleFactor: sc.dpr, isMobile: sc.mobile, hasTouch: sc.mobile,
      serviceWorkers: 'block', locale: 'ar-EG', userAgent: sc.mobile ? UA_M : UA_D,
    })
    const page = await context.newPage()
    const client = await context.newCDPSession(page)
    await client.send('Network.enable')
    await client.send('Performance.enable')
    // Record real encoded sizes for every image response.
    const imgResp = []
    client.on('Network.responseReceived', (e) => {
      if (e.type !== 'Image') return
      imgResp.push({ url: e.response.url, requestId: e.requestId, status: e.response.status, fromCache: e.response.fromDiskCache || e.response.fromServiceWorker })
    })
    const bytes = new Map()
    client.on('Network.loadingFinished', (e) => {
      const r = imgResp.find((x) => x.requestId === e.requestId)
      if (r) r.encodedBytes = e.encodedDataLength
    })

    await page.goto(BASE + pg.url, { waitUntil: 'load', timeout: 60_000 })
    await page.waitForTimeout(7000)
    // Scroll the whole page so every lazy image is requested.
    await page.evaluate(async () => {
      const h = document.documentElement.scrollHeight
      for (let y = 0; y <= h; y += 500) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)) }
      window.scrollTo(0, 0)
    })
    await page.waitForTimeout(3000)

    const dom = await page.evaluate(() => {
      const cards = [...document.querySelectorAll('.product-card')]
      const imgs = [...document.querySelectorAll('img')]
      return {
        dpr: devicePixelRatio,
        viewport: [innerWidth, innerHeight],
        cardCount: cards.length,
        imgCount: imgs.length,
        withSrcset: imgs.filter((i) => i.hasAttribute('srcset')).length,
        withSizes: imgs.filter((i) => i.hasAttribute('sizes')).length,
        withSizesNoSrcset: imgs.filter((i) => i.hasAttribute('sizes') && !i.hasAttribute('srcset')).length,
        loadingLazy: imgs.filter((i) => i.loading === 'lazy').length,
        loadingEager: imgs.filter((i) => i.loading === 'eager').length,
        // How oversized is each rendered image relative to its box?
        oversize: cards.map((c) => {
          const i = c.querySelector('img')
          if (!i) return null
          const r = i.getBoundingClientRect()
          const needW = Math.round(r.width * devicePixelRatio)
          return { nat: [i.naturalWidth, i.naturalHeight], box: [Math.round(r.width), Math.round(r.height)], neededW: needW, factor: +(i.naturalWidth / Math.max(needW, 1)).toFixed(1) }
        }).filter(Boolean),
      }
    })

    const imgs = imgResp.map((r) => ({ url: r.url.split('/').pop().slice(0, 55), kb: r.encodedBytes ? +(r.encodedBytes / 1024).toFixed(1) : null }))
    const totalKb = imgs.reduce((s, i) => s + (i.kb || 0), 0)
    const decoded = await page.evaluate(() => {
      const res = performance.getEntriesByType('resource').filter((r) => r.initiatorType === 'img')
      return {
        decodedKB: +(res.reduce((s, r) => s + (r.decodedBodySize || 0), 0) / 1024).toFixed(1),
        transferKB: +(res.reduce((s, r) => s + (r.transferSize || 0), 0) / 1024).toFixed(1),
        count: res.length,
      }
    })
    const metrics = await client.send('Performance.getMetrics')
    const M = Object.fromEntries(metrics.metrics.map((x) => [x.name, x.value]))

    report[`${sc.name}-${pg.name}`] = {
      scenario: sc.name, page: pg.name,
      dom,
      imageResponses: imgs.sort((a, b) => (b.kb || 0) - (a.kb || 0)),
      imageResponseTotalKB: +totalKb.toFixed(1),
      decoded,
      jsHeapMB: +(M.JSHeapUsedSize / 1048576).toFixed(1),
      nodes: M.Nodes,
      taskMs: +(M.TaskDuration * 1000).toFixed(0),
      layoutMs: +(M.LayoutDuration * 1000).toFixed(0),
      styleMs: +(M.RecalcStyleDuration * 1000).toFixed(0),
    }
    console.log(`${sc.name}-${pg.name}: cards=${dom.cardCount} imgs=${dom.imgCount} sizesNoSrcset=${dom.withSizesNoSrcset} transfer=${decoded.transferKB}KB decoded=${decoded.decodedKB}KB heap=${report[`${sc.name}-${pg.name}`].jsHeapMB}MB nodes=${M.Nodes} task=${report[`${sc.name}-${pg.name}`].taskMs}ms layout=${report[`${sc.name}-${pg.name}`].layoutMs}ms`)
    await context.close()
  }
}
await browser.close()
fs.writeFileSync(path.join(OUT, 'image-lab.json'), JSON.stringify(report, null, 2))

console.log('\n-- oversized images (natural width vs needed width at this DPR) --')
for (const [k, v] of Object.entries(report)) {
  const f = v.dom.oversize.map((o) => o.factor)
  if (!f.length) continue
  console.log(`  ${k.padEnd(24)} factors ${f.join(', ')}`)
}
console.log('\n-- biggest image responses --')
for (const [k, v] of Object.entries(report)) {
  const top = v.imageResponses.slice(0, 4).map((i) => `${i.url} ${i.kb}KB`).join(' | ')
  console.log(`  ${k.padEnd(24)} total=${v.imageResponseTotalKB}KB  ${top}`)
}
console.log('\nwrote', path.join(OUT, 'image-lab.json'))

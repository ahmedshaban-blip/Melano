/* Targeted micro-labs for the three storefront pages.
 *
 * 1. formatCurrency / Intl.NumberFormat cost: how many formatter constructions
 *    does one render of each page perform, and how long does one cost?
 * 2. Infinite-scroll loadMore: the commit cost when the sentinel fires on
 *    collection/offers.
 * 3. Composited layers: how many elements carry an inline transform/opacity
 *    (i.e. Framer-promoted layers) on each page.
 *
 * Usage: LAB_URL=http://127.0.0.1:4180 node perf-lab/micro-lab.mjs
 */
import { chromium } from 'playwright'
import fs from 'node:fs'
import path from 'node:path'

const BASE = process.env.LAB_URL || 'http://127.0.0.1:4180'
const OUT = path.resolve('perf-lab/out')
fs.mkdirSync(OUT, { recursive: true })

const MOBILE = (process.env.LAB_VIEWPORT || 'mobile') === 'mobile'
const VIEWPORT = MOBILE ? { width: 390, height: 844 } : { width: 1440, height: 900 }
const TAG = process.env.LAB_TAG || (MOBILE ? 'mobile' : 'desktop')
const UA = MOBILE
  ? 'Mozilla/5.0 (Linux; Android 12; Pixel 5) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Mobile Safari/537.36'
  : 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36'

const INSTRUMENT = () => {
  // Count Intl.NumberFormat constructions and how long they take.
  const origNF = Intl.NumberFormat
  const stats = { count: 0, totalUs: 0, byStack: {}, enabled: false }
  window.__nf = stats
  Intl.NumberFormat = function (...args) {
    if (!stats.enabled) return new origNF(...args)
    const t0 = performance.now()
    const inst = new origNF(...args)
    stats.count++
    stats.totalUs += (performance.now() - t0) * 1000
    const stack = (new Error().stack || '').split('\n').slice(2, 5).map((l) => l.trim().replace(/^at\s+/, '')).join(' <- ')
    stats.byStack[stack] = (stats.byStack[stack] || 0) + 1
    return inst
  }
  Intl.NumberFormat.prototype = origNF.prototype
  Object.setPrototypeOf(Intl.NumberFormat, origNF)
  window.__nfStart = () => { stats.count = 0; stats.totalUs = 0; stats.byStack = {}; stats.enabled = true }
  window.__nfStop = () => { stats.enabled = false; return { count: stats.count, totalUs: +stats.totalUs.toFixed(1), byStack: stats.byStack } }

  // Count composited-layer hints + inline transforms currently in the DOM.
  window.__layers = () => {
    const all = [...document.querySelectorAll('*')]
    let inlineTransform = 0, inlineOpacity = 0, willChange = 0, contain = 0, backface = 0
    const samples = []
    for (const el of all) {
      const st = el.getAttribute('style') || ''
      const cs = getComputedStyle(el)
      const t = st.includes('transform') || st.includes('translate')
      const o = st.includes('opacity')
      if (t) { inlineTransform++; if (samples.length < 15) samples.push(`${el.tagName}.${String(el.className || '').slice(0, 40)} :: ${st.slice(0, 70)}`) }
      if (o) inlineOpacity++
      if (cs.willChange && cs.willChange !== 'auto') willChange++
      if (cs.contain && cs.contain !== 'none') contain++
      if (cs.backfaceVisibility && cs.backfaceVisibility !== 'visible') backface++
    }
    return { total: all.length, inlineTransform, inlineOpacity, willChange, contain, backface, samples }
  }
}

async function withPage(browser, url, fn, { throttle = 1 } = {}) {
  const context = await browser.newContext({
    viewport: VIEWPORT, deviceScaleFactor: MOBILE ? 3 : 1, isMobile: MOBILE, hasTouch: MOBILE,
    serviceWorkers: 'block', locale: 'ar-EG', userAgent: UA,
  })
  const page = await context.newPage()
  const client = await context.newCDPSession(page)
  await client.send('Performance.enable')
  if (throttle > 1) await client.send('Emulation.setCPUThrottlingRate', { rate: throttle })
  await page.addInitScript(INSTRUMENT)
  await page.goto(BASE + url, { waitUntil: 'load', timeout: 60_000 })
  await page.waitForTimeout(6000)
  const out = await fn(page, client)
  await context.close()
  return out
}

const browser = await chromium.launch()
const report = {}

// ---- 1 + 3: formatter cost and layer count per page ----
for (const [name, url] of [['home', '/'], ['collection', '/collection'], ['offers', '/offers']]) {
  report[name] = await withPage(browser, url, async (page) => {
    const layers = await page.evaluate(() => window.__layers())
    // Force one extra React render by toggling the view mode (collection/offers)
    // or by a state change the page already owns; measure formatter work in it.
    await page.evaluate(() => window.__nfStart())
    const renders = await page.evaluate(async () => {
      // collection/offers: switching view mode re-renders the listing
      const btn = document.querySelector('.collection-view-toggle button:nth-child(2)')
        || document.querySelector('.collection-view-toggle--desktop button:nth-child(2)')
      if (btn) { btn.click(); await new Promise((r) => setTimeout(r, 400)); btn.click() }
      await new Promise((r) => setTimeout(r, 400))
      return !!btn
    })
    const nf = await page.evaluate(() => window.__nfStop())
    const cards = await page.evaluate(() => document.querySelectorAll('.product-card').length)
    const priceText = await page.evaluate(() => document.querySelectorAll('.product-card__price-row p').length)
    return { layers, nf, renders, cards, priceText }
  })
}

// ---- 2: infinite scroll loadMore commit cost on collection / offers ----
for (const [name, url] of [['collection', '/collection'], ['offers', '/offers']]) {
  report[`${name}-loadMore`] = await withPage(browser, url, async (page, client) => {
    const before = await page.evaluate(() => ({
      cards: document.querySelectorAll('.product-card').length,
      height: document.documentElement.scrollHeight,
    }))
    const m0 = await client.send('Performance.getMetrics')
    const t0 = Date.now()
    // scroll to the sentinel in small steps so the IO fires naturally
    await page.evaluate(async () => {
      const target = document.querySelector('.load-more-container')
      const y = target ? target.getBoundingClientRect().top + window.scrollY - window.innerHeight + 100 : document.documentElement.scrollHeight
      for (let s = 0; s <= y; s += 300) { window.scrollTo(0, s); await new Promise((r) => requestAnimationFrame(r)) }
      window.scrollTo(0, y)
    })
    // wait for the new cards to appear
    let grew = false
    try {
      await page.waitForFunction((n) => document.querySelectorAll('.product-card').length > n, before.cards, { timeout: 8000 })
      grew = true
    } catch { /* never grew */ }
    await page.waitForTimeout(600)
    const m1 = await client.send('Performance.getMetrics')
    const after = await page.evaluate(() => ({
      cards: document.querySelectorAll('.product-card').length,
      height: document.documentElement.scrollHeight,
      url: location.pathname + location.search,
      nodes: document.querySelectorAll('*').length,
    }))
    const M = (r) => Object.fromEntries(r.metrics.map((x) => [x.name, x.value]))
    const a = M(m0); const b = M(m1)
    const d = {}
    for (const k of Object.keys(b)) if (typeof b[k] === 'number' && typeof a[k] === 'number') d[k] = b[k] - a[k]
    return {
      before, after, grew, wallMs: Date.now() - t0,
      cardsAdded: after.cards - before.cards,
      nodesAdded: d.Nodes,
      taskMs: +(d.TaskDuration * 1000).toFixed(1),
      scriptMs: +(d.ScriptDuration * 1000).toFixed(1),
      styleMs: +(d.RecalcStyleDuration * 1000).toFixed(1),
      layoutMs: +(d.LayoutDuration * 1000).toFixed(1),
      layoutCount: d.LayoutCount, recalcStyleCount: d.RecalcStyleCount,
    }
  }, { throttle: 4 })
}

// ---- formatter micro-benchmark (raw, in-page) ----
report.intlBench = await withPage(browser, '/', async (page) => page.evaluate(() => {
  const bench = (fn, n) => { const t = performance.now(); for (let i = 0; i < n; i++) fn(i); return +(((performance.now() - t) / n) * 1000).toFixed(1) }
  const fresh = bench((i) => new Intl.NumberFormat('ar-EG', { style: 'currency', currency: 'EGP', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(i * 7.5), 300)
  const cachedFmt = new Intl.NumberFormat('ar-EG', { style: 'currency', currency: 'EGP', minimumFractionDigits: 2, maximumFractionDigits: 2 })
  const cached = bench((i) => cachedFmt.format(i * 7.5), 300)
  return { freshUsPerCall: fresh, cachedUsPerCall: cached, ratio: +(fresh / Math.max(cached, 0.001)).toFixed(1) }
}))

await browser.close()
fs.writeFileSync(path.join(OUT, `micro-${TAG}.json`), JSON.stringify(report, null, 2))
console.log(JSON.stringify(report, null, 2))
console.log('\nwrote', path.join(OUT, `micro-${TAG}.json`))

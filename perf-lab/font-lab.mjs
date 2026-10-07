/* Which webfont families does the Home page actually download, and how many
 * bytes each? Browsers only fetch an @font-face file when a rendered element
 * uses that family, so this measures real usage, not the request list.
 *
 * Usage: LAB_URL=http://127.0.0.1:4174 node perf-lab/font-lab.mjs
 */
import { chromium } from 'playwright'
import fs from 'node:fs'
import path from 'node:path'

const BASE = process.env.LAB_URL || 'http://127.0.0.1:4174'
const OUT = path.resolve('perf-lab/out')
fs.mkdirSync(OUT, { recursive: true })

const browser = await chromium.launch()
const context = await browser.newContext({
  viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true,
  serviceWorkers: 'block',
  userAgent: 'Mozilla/5.0 (Linux; Android 12; Pixel 5) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Mobile Safari/537.36',
})
const page = await context.newPage()
const fontResponses = []
const cssResponses = []
page.on('response', async (r) => {
  const url = r.url()
  if (/fonts\.gstatic\.com/.test(url)) {
    let size = 0
    try { size = (await r.body()).length } catch { /* ignore */ }
    fontResponses.push({ url, size, status: r.status(), timing: Date.now() })
  }
  if (/fonts\.googleapis\.com/.test(url)) {
    let body = ''
    try { body = await r.text() } catch { /* ignore */ }
    cssResponses.push({ url, bytes: body.length })
  }
})
const t0 = Date.now()
await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' })
await page.waitForTimeout(9000)
const rel = fontResponses.map((f) => ({ ...f, atMs: f.timing - t0 }))

// family -> file mapping from the Google CSS, plus what is actually loaded
const loaded = await page.evaluate(() => {
  const out = []
  document.fonts.forEach((f) => {
    out.push({ family: f.family, weight: f.weight, style: f.style, status: f.status })
  })
  // which elements use which families, and on which text
  const usage = {}
  for (const el of document.querySelectorAll('body *')) {
    const cs = getComputedStyle(el)
    const fam = cs.fontFamily
    if (usage[fam]) usage[fam].count++
    else usage[fam] = { count: 1, sample: (el.textContent || '').trim().slice(0, 30), tag: el.tagName }
  }
  return { faces: out, usage }
})

const byFamily = {}
for (const f of rel) {
  const m = /^\/([^/]+)\//.exec(new URL(f.url).pathname)
  const key = m ? m[1] : 'unknown'
  if (!byFamily[key]) byFamily[key] = { files: 0, bytes: 0, urls: [] }
  byFamily[key].files++
  byFamily[key].bytes += f.size
  byFamily[key].urls.push(f.url.split('/').pop())
}
const totalBytes = rel.reduce((a, b) => a + b.size, 0)

console.log('\n==== webfont download report (Home, prod, cold) ====')
console.log('font files fetched:', rel.length, '| total:', (totalBytes / 1024).toFixed(1), 'kB')
console.log('\nby family (path segment):')
for (const [fam, v] of Object.entries(byFamily).sort((a, b) => b[1].bytes - a[1].bytes)) {
  console.log(`  ${fam.padEnd(28)} ${String(v.files).padStart(2)} files  ${(v.bytes / 1024).toFixed(1).padStart(8)} kB`)
}
console.log('\nfirst font request at:', Math.min(...rel.map((r) => r.atMs)), 'ms | last at:', Math.max(...rel.map((r) => r.atMs)), 'ms')
console.log('\ncss2 stylesheet bytes:', JSON.stringify(cssResponses.map((c) => c.bytes)))
console.log('\n@font-face declared:', loaded.faces.length)
console.log(JSON.stringify(loaded.faces.slice(0, 40), null, 1))
console.log('\ncomputed font-family usage on the page:')
for (const [fam, v] of Object.entries(loaded.usage).sort((a, b) => b[1].count - a[1].count).slice(0, 12)) {
  console.log(`  ${String(v.count).padStart(4)} els  ${fam.slice(0, 70)}  e.g. <${v.tag}> "${v.sample}"`)
}

fs.writeFileSync(path.join(OUT, 'font-report.json'), JSON.stringify({ totalBytes, byFamily, rel, css: cssResponses, loaded }, null, 2))
await context.close()
await browser.close()
console.log('\nwrote', path.join(OUT, 'font-report.json'))

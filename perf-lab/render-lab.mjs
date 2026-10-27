/* Render-count lab: does a storefront interaction re-render product cards that
 * did not change?
 *
 * Instruments React's commit phase by counting how many times ProductCard's
 * function body runs. A `memo`'d card whose props are stable must not re-run
 * when an unrelated piece of page state changes (view-mode toggle, filter
 * toggle, toast timer, price slider).
 *
 * Also counts IntersectionObserver constructions during the same interactions:
 * `InfiniteScrollPagination`'s effect depends on an inline `onLoadMore`, so an
 * unstable callback identity rebuilds the observer on every render.
 *
 * Usage: LAB_URL=http://127.0.0.1:4180 node perf-lab/render-lab.mjs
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

/* Counting ProductCard renders from outside React is not possible directly, so
 * we count the DOM side-effects a card render produces: every render of
 * ProductCard calls formatCurrency twice (price + original price) and reads
 * product.id. Instead of hooking React internals, count `Intl.NumberFormat`
 * constructions — one per formatCurrency call — plus how many distinct cards
 * are re-rendered. React Compiler may cache formatCurrency per input, in which
 * case the count stays flat; that is exactly what we want to learn. */
const INSTRUMENT = () => {
  const S = { nf: 0, io: 0, nfEnabled: false, nfStacks: {}, ioStacks: [] }
  window.__rl = S

  const origNF = Intl.NumberFormat
  Intl.NumberFormat = function (...args) {
    if (S.nfEnabled) {
      S.nf++
      const stack = (new Error().stack || '').split('\n').slice(2, 4).map((l) => l.trim().replace(/^at\s+/, '')).join(' <- ')
      S.nfStacks[stack] = (S.nfStacks[stack] || 0) + 1
    }
    return new origNF(...args)
  }
  Intl.NumberFormat.prototype = origNF.prototype
  Object.setPrototypeOf(Intl.NumberFormat, origNF)

  const OrigIO = window.IntersectionObserver
  window.IntersectionObserver = function (cb, opts) {
    S.io++
    if (S.ioEnabled) {
      S.ioStacks.push((new Error().stack || '').split('\n').slice(2, 5).map((l) => l.trim().replace(/^at\s+/, '').replace(/\(.*[\\/]/, '(')).join(' <- '))
    }
    return new OrigIO(cb, opts)
  }
  window.IntersectionObserver.prototype = OrigIO.prototype

  // Count React commits that touch the product grid.
  const commits = []
  const mo = new MutationObserver((recs) => {
    let grid = 0
    for (const r of recs) {
      if (r.type === 'childList' && r.target.nodeType === 1 && r.target.classList &&
        (r.target.classList.contains('collection-grid') || r.target.classList.contains('collection-list') ||
         r.target.classList.contains('home-arrivals-grid') || r.target.classList.contains('home-sale-grid'))) {
        grid += r.addedNodes.length + r.removedNodes.length
      }
    }
    if (grid) commits.push([Math.round(performance.now()), grid])
  })
  const attach = () => {
    if (!document.body) return requestAnimationFrame(attach)
    mo.observe(document.body, { childList: true, subtree: true })
  }
  requestAnimationFrame(attach)
  window.__rlCommits = () => commits

  window.__rlStart = () => { S.nf = 0; S.nfEnabled = true; S.io = 0; S.ioEnabled = true; S.nfStacks = {}; S.ioStacks = []; commits.length = 0 }
  window.__rlStop = () => { S.nfEnabled = false; S.ioEnabled = false; return { nf: S.nf, io: S.io, nfStacks: S.nfStacks, ioStacks: S.ioStacks.slice(0, 6), commits: commits.slice() } }
}

async function scenario(browser, { url, name, steps }) {
  const context = await browser.newContext({
    viewport: VIEWPORT, deviceScaleFactor: MOBILE ? 3 : 1, isMobile: MOBILE, hasTouch: MOBILE,
    serviceWorkers: 'block', locale: 'ar-EG', userAgent: UA,
  })
  const page = await context.newPage()
  await page.addInitScript(INSTRUMENT)
  await page.goto(BASE + url, { waitUntil: 'load', timeout: 60_000 })
  await page.waitForTimeout(6000)

  const results = []
  for (const step of steps) {
    await page.evaluate(() => window.__rlStart())
    const t0 = Date.now()
    await page.evaluate(step.script)
    await page.waitForTimeout(step.settleMs ?? 500)
    const r = await page.evaluate(() => window.__rlStop())
    const gridNodes = r.commits.reduce((a, c) => a + c[1], 0)
    results.push({ step: step.name, ms: Date.now() - t0, ...r, commits: r.commits.length, gridNodes })
  }
  await context.close()
  return { url, name, results }
}

const viewToggle = `(async () => {
  const b = document.querySelector('.collection-view-toggle button:nth-child(2)') || document.querySelector('.collection-view-toggle--desktop button:nth-child(2)')
  if (!b) return 'no-button'
  b.click(); await new Promise(r=>setTimeout(r,300)); b.click()
  return 'ok'
})()`

const filterToggle = `(async () => {
  const b = document.querySelector('.filter-toggle-btn')
  if (!b) return 'no-button'
  b.click(); await new Promise(r=>setTimeout(r,300))
  const c = document.querySelector('.filter-drawer-close-btn'); if (c) c.click()
  return 'ok'
})()`

const sortChange = `(async () => {
  const s = document.querySelector('.collection-toolbar select')
  if (!s) return 'no-button'
  const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype,'value').set
  setter.call(s,'price-desc'); s.dispatchEvent(new Event('change',{bubbles:true}))
  await new Promise(r=>setTimeout(r,400))
  setter.call(s,'popular'); s.dispatchEvent(new Event('change',{bubbles:true}))
  return 'ok'
})()`

const categoryToggle = `(async () => {
  const c = document.querySelector('.collection-filter-option input[type=checkbox]')
  if (!c) return 'no-button'
  c.click(); await new Promise(r=>setTimeout(r,400)); c.click()
  return 'ok'
})()`

const priceSlider = `(async () => {
  const r = document.querySelector('.collection-price-range')
  if (!r) return 'no-button'
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set
  for (const v of [900, 600, 300]) { setter.call(r, String(v)); r.dispatchEvent(new Event('input',{bubbles:true})); await new Promise(x=>setTimeout(x,250)) }
  return 'ok'
})()`

const scrollAll = `(async () => {
  const h = document.documentElement.scrollHeight
  for (let y=0;y<=h;y+=400){ window.scrollTo(0,y); await new Promise(r=>requestAnimationFrame(r)) }
  window.scrollTo(0,0)
  return 'ok'
})()`

const steps = [
  { name: 'viewModeToggle', script: viewToggle },
  { name: 'filterToggle', script: filterToggle },
  { name: 'sortChange x2', script: sortChange },
  { name: 'categoryToggle x2', script: categoryToggle },
  { name: 'priceSlider x3', script: priceSlider },
  { name: 'scrollPage', script: scrollAll, settleMs: 1500 },
]

const browser = await chromium.launch()
const out = {}
for (const s of [
  { url: '/collection', name: 'collection' },
  { url: '/offers', name: 'offers' },
  { url: '/', name: 'home' },
]) {
  out[s.name] = await scenario(browser, { ...s, steps: s.name === 'home' ? [steps[5]] : steps })
  console.log(`\n== ${s.name} ==`)
  for (const r of out[s.name].results) {
    console.log(`  ${r.step.padEnd(20)} nf=${String(r.nf).padStart(4)} io=${String(r.io).padStart(3)} commits=${String(r.commits).padStart(3)} gridNodes=${r.gridNodes}`)
    if (r.nf > 0) console.log(`      nf stacks: ${JSON.stringify(Object.keys(r.nfStacks).slice(0, 3))}`)
    if (r.io > 0) console.log(`      io stacks: ${JSON.stringify(r.ioStacks.slice(0, 2))}`)
  }
}
await browser.close()
fs.writeFileSync(path.join(OUT, `render-${TAG}.json`), JSON.stringify(out, null, 2))
console.log('\nwrote', path.join(OUT, `render-${TAG}.json`))

/* Navigation lab: what does an in-app (client-side) route change between
 * الرئيسية / المنتجات / التخفيضات actually cost?
 *
 * For each hop it records, from the click:
 *   - click -> destination URL committed
 *   - click -> destination content in the DOM (the destination's own marker)
 *   - click -> first stable frame (no long task for 200ms)
 *   - every long task and every frame >50ms in the window, with LoAF attribution
 *   - the deferred-sections commit on the homepage (below-fold sections mount
 *     1500ms after the reveal gate opens) is reported separately, because it is
 *     a single large commit that happens after the page already looks loaded.
 *
 * Usage: LAB_URL=http://127.0.0.1:4180 node perf-lab/nav-lab.mjs [reps]
 */
import { chromium } from 'playwright'
import fs from 'node:fs'
import path from 'node:path'

const BASE = process.env.LAB_URL || 'http://127.0.0.1:4180'
const REPS = Number(process.argv[2] || 3)
const MOBILE = (process.env.LAB_VIEWPORT || 'mobile') === 'mobile'
const VIEWPORT = MOBILE ? { width: 390, height: 844 } : { width: 1440, height: 900 }
const DPR = MOBILE ? 3 : 1
const TAG = process.env.LAB_TAG || (MOBILE ? 'mobile' : 'desktop')
const THROTTLE = Number(process.env.LAB_THROTTLE || 1)
const OUT = path.resolve('perf-lab/out')
fs.mkdirSync(OUT, { recursive: true })

const UA = MOBILE
  ? 'Mozilla/5.0 (Linux; Android 12; Pixel 5) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Mobile Safari/537.36'
  : 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36'

// Route-identity predicates, not shared selectors: `/collection` and `/offers`
// both render `.collection-grid .product-card`, so a shared selector reports the
// *previous* page's cards and makes the hop look instant. Each predicate must
// only become true once the destination itself is on screen.
const MARKER = {
  '/': () => !!document.querySelector('.home-hero__content h1'),
  '/collection': () => {
    const h = document.querySelector('.collection-page h1.visually-hidden')
    return !!h && !h.textContent.includes('عروض')
  },
  '/offers': () => {
    const h = document.querySelector('.collection-page h1.visually-hidden')
    return !!h && h.textContent.includes('عروض')
  },
}

const HOPS = [
  { label: 'home->collection', from: '/', to: '/collection' },
  { label: 'home->offers', from: '/', to: '/offers' },
  { label: 'collection->home', from: '/collection', to: '/' },
  { label: 'collection->offers', from: '/collection', to: '/offers' },
  { label: 'offers->home', from: '/offers', to: '/' },
  { label: 'offers->collection', from: '/offers', to: '/collection' },
]

const INSTRUMENT = () => {
  const L = {
    frames: [], frameAt: [], longTasks: [], loaf: [], marks: [], running: false,
    rafId: null, mutationCommitTimes: [], deferredMountAt: null,
  }
  window.__lab = L
  try {
    new PerformanceObserver((l) => { for (const e of l.getEntries()) L.longTasks.push([+e.startTime.toFixed(1), +e.duration.toFixed(1)]) })
      .observe({ type: 'longtask', buffered: true })
  } catch { /* ignore */ }
  try {
    new PerformanceObserver((l) => {
      for (const e of l.getEntries()) L.loaf.push({
        start: Math.round(e.startTime), dur: Math.round(e.duration),
        blocking: Math.round(e.blockingDuration || 0),
        styleAndLayout: e.styleAndLayoutStart ? Math.round(e.startTime + e.duration - e.styleAndLayoutStart) : 0,
        scripts: (e.scripts || []).slice(0, 5).map((s) => ({ name: s.name, dur: Math.round(s.duration), invoker: s.invoker, type: s.invokerType, source: (s.sourceURL || '').split('/').pop() })),
      })
    }).observe({ type: 'long-animation-frame', buffered: true })
  } catch { /* ignore */ }
  try {
    const mo = new MutationObserver((recs) => {
      let added = 0
      for (const r of recs) added += r.addedNodes ? r.addedNodes.length : 0
      if (added) L.mutationCommitTimes.push([Math.round(performance.now()), added])
      if (!L.deferredMountAt && document.querySelector('.home-promo') && document.querySelector('.home-newsletter')) {
        L.deferredMountAt = Math.round(performance.now())
      }
    })
    mo.observe(document.documentElement, { childList: true, subtree: true })
  } catch { /* ignore */ }
  let last = performance.now()
  const tick = (t) => {
    if (!L.running) return
    L.frames.push(+(t - last).toFixed(2)); L.frameAt.push(Math.round(t)); last = t
    L.rafId = requestAnimationFrame(tick)
  }
  window.__labStart = () => {
    L.running = true; last = performance.now()
    L.frames = []; L.frameAt = []; L.longTasks = []; L.loaf = []; L.mutationCommitTimes = []; L.deferredMountAt = null
    L.t0 = Math.round(performance.now()); L.rafId = requestAnimationFrame(tick)
  }
  window.__labStop = () => { L.running = false; L.t1 = Math.round(performance.now()); if (L.rafId) cancelAnimationFrame(L.rafId) }
}

const q = (arr, p) => { if (!arr.length) return 0; const s = [...arr].sort((a, b) => a - b); return +s[Math.min(s.length - 1, Math.floor(s.length * p))].toFixed(1) }
const ms = (v) => +(v * 1000).toFixed(1)

async function run(browser, rep) {
  const context = await browser.newContext({
    viewport: VIEWPORT, deviceScaleFactor: DPR, isMobile: MOBILE, hasTouch: MOBILE,
    serviceWorkers: 'block', locale: 'ar-EG', userAgent: UA,
  })
  const page = await context.newPage()
  const client = await context.newCDPSession(page)
  await client.send('Performance.enable')
  if (THROTTLE > 1) await client.send('Emulation.setCPUThrottlingRate', { rate: THROTTLE })
  await page.addInitScript(INSTRUMENT)

  await page.goto(BASE + '/', { waitUntil: 'load', timeout: 60_000 })
  await page.waitForTimeout(6500)

  const results = []
  for (const hop of HOPS) {
    if (new URL(page.url()).pathname !== hop.from) {
      await page.goto(BASE + hop.from, { waitUntil: 'load' })
      await page.waitForTimeout(4000)
    }
    // Below 1024px the nav collapses behind a hamburger, so the destination
    // link is in the DOM but not visible. Open the menu *before* the window
    // starts so the measurement covers the route change, not the menu.
    if (MOBILE) {
      await page.evaluate(async () => {
        const toggle = document.querySelector('.home-nav__toggle')
        if (toggle && toggle.getAttribute('aria-expanded') !== 'true') {
          toggle.click()
          await new Promise((r) => setTimeout(r, 400))
        }
      })
      await page.waitForTimeout(250)
    }
    await page.evaluate(() => window.__labStart())
    const m0 = await client.send('Performance.getMetrics')

    // Click the nav link, then wait for the destination marker.
    const t0 = Date.now()
    let committed = null
    await page.evaluate((to) => { window.__navTo = to }, hop.to)
    const clickPromise = page.locator(`nav a[href="${hop.to}"]`).first().click({ timeout: 5000 })
    try {
      // The predicate runs in-page; passing it as a string keeps Playwright from
      // serialising a closure that references page globals.
      await page.waitForFunction(`(${MARKER[hop.to].toString()})()`, undefined, { timeout: 8000, polling: 'raf' })
      committed = Date.now() - t0
    } catch { /* marker never showed */ }
    await clickPromise.catch(() => {})
    const urlAt = new URL(page.url()).pathname

    // Wait for the window to settle: no long task for 250ms, max 4s.
    const deadline = Date.now() + 4000
    let stable = null
    while (Date.now() < deadline) {
      await page.waitForTimeout(150)
      const lastLt = await page.evaluate(() => {
        const lt = window.__lab.longTasks
        return lt.length ? lt[lt.length - 1][0] : 0
      })
      const now = await page.evaluate(() => Math.round(performance.now()))
      if (now - lastLt > 250) { stable = Date.now() - t0; break }
    }
    await page.evaluate(() => window.__labStop())

    const m1 = await client.send('Performance.getMetrics')
    const lab = await page.evaluate(() => ({
      frames: window.__lab.frames, frameAt: window.__lab.frameAt,
      longTasks: window.__lab.longTasks, loaf: window.__lab.loaf,
      t0: window.__lab.t0, t1: window.__lab.t1,
      deferredMountAt: window.__lab.deferredMountAt,
      commits: window.__lab.mutationCommitTimes.slice(0, 60),
    }))
    const M = (r) => Object.fromEntries(r.metrics.map((x) => [x.name, x.value]))
    const a = M(m0); const b = M(m1)
    const d = {}
    for (const k of Object.keys(b)) if (typeof b[k] === 'number' && typeof a[k] === 'number') d[k] = b[k] - a[k]

    const inW = (t) => t >= lab.t0 && t <= lab.t1
    const lt = lab.longTasks.filter(([s, dur]) => inW(s) || inW(s + dur))
    const lf = lab.loaf.filter((e) => inW(e.start) || inW(e.start + e.dur))
    const inv = {}
    for (const e of lf) for (const s of e.scripts) { const k = `${s.type} :: ${s.invoker || s.name} :: ${s.source}`; inv[k] = (inv[k] || 0) + s.dur }

    results.push({
      ...hop, rep,
      urlAt,
      markerMs: committed,
      stableMs: stable,
      windowMs: lab.t1 - lab.t0,
      frames: lab.frames.length,
      p50: q(lab.frames, 0.5), p90: q(lab.frames, 0.9), p95: q(lab.frames, 0.95),
      worst: lab.frames.length ? +Math.max(...lab.frames).toFixed(1) : 0,
      over33: lab.frames.filter((f) => f > 33.4).length,
      over50: lab.frames.filter((f) => f > 50).length,
      over100: lab.frames.filter((f) => f > 100).length,
      longTasks: lt.length,
      longTaskMs: lt.reduce((s, [, dur]) => s + dur, 0),
      worstLongTasks: lt.slice().sort((x, y) => y[1] - x[1]).slice(0, 5).map(([s, dur]) => [Math.round(s - lab.t0), dur]),
      loafBlocking: lf.reduce((s, e) => s + e.blocking, 0),
      loafStyleLayout: lf.reduce((s, e) => s + e.styleAndLayout, 0),
      loafInvokers: Object.entries(inv).sort((x, y) => y[1] - x[1]).slice(0, 8),
      scriptMs: ms(d.ScriptDuration), taskMs: ms(d.TaskDuration),
      styleMs: ms(d.RecalcStyleDuration), layoutMs: ms(d.LayoutDuration),
      recalcStyleCount: d.RecalcStyleCount, layoutCount: d.LayoutCount,
      nodes: d.Nodes,
      deferredMountMs: lab.deferredMountAt != null ? lab.deferredMountAt - lab.t0 : null,
      slowFrames: lab.frames.map((v, i) => [lab.frameAt[i] - lab.t0, v]).filter((x) => x[1] > 50).slice(0, 12),
    })
  }

  await context.close()
  return results
}

const browser = await chromium.launch()
const all = []
for (let rep = 1; rep <= REPS; rep++) {
  const rs = await run(browser, rep)
  all.push(...rs)
  console.log(`rep${rep} ` + rs.map((r) => `${r.label}[marker=${r.markerMs}ms stable=${r.stableMs}ms worst=${r.worst}ms lt=${r.longTasks}(${r.longTaskMs}ms) def=${r.deferredMountMs}]`).join('\n      '))
}
await browser.close()

const med = (arr) => { const s = arr.filter((v) => typeof v === 'number').sort((a, b) => a - b); return s.length ? +(s[Math.floor(s.length / 2)]).toFixed(1) : null }
const rows = HOPS.map((h) => {
  const rs = all.filter((r) => r.label === h.label)
  const p = (f) => med(rs.map(f).filter((v) => v != null))
  return {
    hop: h.label,
    markerMs: p((r) => r.markerMs),
    stableMs: p((r) => r.stableMs),
    worst: p((r) => r.worst),
    over50: p((r) => r.over50),
    over100: p((r) => r.over100),
    longTasks: p((r) => r.longTasks),
    longTaskMs: p((r) => r.longTaskMs),
    loafBlocking: p((r) => r.loafBlocking),
    loafStyleLayout: p((r) => r.loafStyleLayout),
    scriptMs: p((r) => r.scriptMs),
    styleMs: p((r) => r.styleMs),
    layoutMs: p((r) => r.layoutMs),
    recalcStyle: p((r) => r.recalcStyleCount),
    nodesAdded: p((r) => r.nodes),
    deferredMountMs: p((r) => r.deferredMountMs),
  }
})
fs.writeFileSync(path.join(OUT, `nav-${TAG}.json`), JSON.stringify({ tag: TAG, rows, all }, null, 2))
console.log(`\n================ NAVIGATION ${TAG} (medians, cpu ${THROTTLE}x) ================`)
console.table(rows)
console.log('\n-- worst long tasks per hop (rep1) --')
for (const r of all.filter((x) => x.rep === 1)) console.log(`  ${r.label.padEnd(22)} ${JSON.stringify(r.worstLongTasks)}`)
console.log('\n-- LoAF invokers per hop (rep1) --')
for (const r of all.filter((x) => x.rep === 1)) console.log(`  ${r.label.padEnd(22)} ${JSON.stringify(r.loafInvokers.slice(0, 4))}`)
console.log('\nwrote', path.join(OUT, `nav-${TAG}.json`))

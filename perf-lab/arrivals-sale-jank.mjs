/* Targeted jank audit for the "وصل حديثاً" (`.home-arrivals-grid`) and
 * "عروض الموسم" (`.home-sale-grid`) sections on the homepage.
 *
 * The other scroll A/Bs measure the whole-page scroll pass. This one measures
 * only the window in which each of the two grids enters the viewport, because
 * that is the user's reported symptom ("drop frames when these sections come
 * in"), and a whole-page average hides it.
 *
 * Method: scroll in fixed steps. The first moment a target grid's top crosses
 * 85% of the viewport, open a measurement window for SECTION_WINDOW_MS and
 * collect the frames, long tasks and LoAF entries that land inside it. Repeat
 * for the second grid. Report per-section p95 / worst / over50 / over100.
 *
 * Arms disable exactly one suspect each (same idea as home-scroll-ab.mjs) so a
 * coupled cause can be isolated:
 *
 *   baseline        nothing changed
 *   no-framer       the Framer reveal layer on the grids (opacity+x+y)
 *   no-parallax     scroll-linked parallax on hero/promo pictures
 *   no-shadows      box/text shadows (a repaint cost on every reveal frame)
 *   no-images       product photos hidden (removes raster/decode during reveal)
 *   no-css-anims    the infinite bloom + marquee keyframes
 *   floor           everything off (lower bound)
 *
 * Usage (production preview must already be up):
 *   npm run build
 *   npm run preview -- --host 127.0.0.1 --port 4173
 *   node perf-lab/arrivals-sale-jank.mjs                 # desktop, all arms
 *   LAB_THROTTLE=4 node perf-lab/arrivals-sale-jank.mjs  # 4x CPU (phone-class)
 *   ARMS=baseline,no-framer node perf-lab/arrivals-sale-jank.mjs
 */
import { chromium } from 'playwright'
import fs from 'node:fs'
import path from 'node:path'

const BASE = process.env.LAB_URL || 'http://127.0.0.1:4173'
const REPS = Number(process.env.REPS || 3)
const THROTTLE = Number(process.env.LAB_THROTTLE || 1)
const SECTION_WINDOW_MS = Number(process.env.SECTION_WINDOW_MS || 1600)
const MOBILE = process.env.LAB_MOBILE === '1'
const OUT = path.resolve('perf-lab/out')
fs.mkdirSync(OUT, { recursive: true })

const ARRIVALS = '.home-arrivals-grid'
const SALES = '.home-sale-grid'

const ARMS = {
  baseline: {},
  'no-framer': {
    css: '.home-arrivals-grid>*, .home-sale-grid>*, .home-section-heading{transition:none !important;transform:none !important;opacity:1 !important;animation:none !important}',
  },
  'no-parallax': { init: () => { window.__forceNoParallax = true } },
  'no-shadows': { css: '*{box-shadow:none !important;text-shadow:none !important}' },
  'no-images': { css: '.home-arrivals-grid img, .home-sale-grid img{visibility:hidden !important}' },
  'no-css-anims': { css: '*{animation:none !important}' },
  floor: {
    css: '*{animation:none !important;transition:none !important;box-shadow:none !important;text-shadow:none !important}.home-arrivals-grid>*, .home-sale-grid>*{transform:none !important;opacity:1 !important}',
  },
}

/* Records frames continuously. Named windows are opened/closed from the driver
 * once a grid starts entering the viewport. Multiple windows may be open at
 * once (the two grids are far enough apart that they are not, but this keeps
 * the instrument honest if they ever overlap). */
const INSTRUMENT = () => {
  const J = { frames: [], longTasks: [], loaf: [], windows: {} }
  window.__jank = J
  try {
    new PerformanceObserver((l) => { for (const e of l.getEntries()) J.longTasks.push([Math.round(e.startTime), Math.round(e.duration)]) })
      .observe({ type: 'longtask', buffered: true })
  } catch { /* ignore */ }
  try {
    new PerformanceObserver((l) => {
      for (const e of l.getEntries()) J.loaf.push({ start: Math.round(e.startTime), dur: Math.round(e.duration), blocking: Math.round(e.blockingDuration || 0), styleAndLayout: e.styleAndLayoutStart ? Math.round(e.startTime + e.duration - e.styleAndLayoutStart) : 0 })
    }).observe({ type: 'long-animation-frame', buffered: true })
  } catch { /* ignore */ }
  let last = performance.now()
  const tick = (t) => {
    const d = +(t - last).toFixed(2)
    J.frames.push([Math.round(t), d])
    for (const w of Object.values(J.windows)) if (w.open) w.samples.push(d)
    last = t
    requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
  window.__jankOpen = (name) => { J.windows[name] = { name, samples: [], t0: Math.round(performance.now()), open: true } }
  window.__jankClose = (name) => { const w = J.windows[name]; if (w && w.open) { w.t1 = Math.round(performance.now()); w.open = false } }
}

const q = (arr, p) => { if (!arr.length) return 0; const s = [...arr].sort((a, b) => a - b); return +s[Math.min(s.length - 1, Math.floor(s.length * p))].toFixed(1) }

async function run(name, arm, rep) {
  const browser = await chromium.launch()
  const context = await browser.newContext({
    viewport: MOBILE ? { width: 390, height: 844 } : { width: 1440, height: 900 },
    deviceScaleFactor: MOBILE ? 3 : 1, isMobile: MOBILE, hasTouch: MOBILE,
    serviceWorkers: 'block', locale: 'ar-EG',
  })
  const page = await context.newPage()
  const client = await context.newCDPSession(page)
  await client.send('Performance.enable')
  if (THROTTLE > 1) await client.send('Emulation.setCPUThrottlingRate', { rate: THROTTLE })
  await page.addInitScript(INSTRUMENT)
  if (arm.init) await page.addInitScript(arm.init)
  if (arm.css) {
    await page.addInitScript((rules) => {
      const apply = () => { const s = document.createElement('style'); s.dataset.lab = '1'; s.textContent = rules; (document.head || document.documentElement).appendChild(s) }
      if (document.head) apply(); else document.addEventListener('DOMContentLoaded', apply, { once: true })
    }, arm.css)
  }

  await page.goto(BASE + '/', { waitUntil: 'load', timeout: 60_000 })
  // Let the splash + hero entrance + the deferred sections mount fully.
  await page.waitForTimeout(7000)
  await page.waitForSelector(ARRIVALS, { timeout: 15_000 })
  await page.waitForSelector(SALES, { timeout: 15_000 })

  const before = await client.send('Performance.getMetrics')

  /* Drive the scroll. For each grid, the first time its top crosses 85% of the
   * viewport we open a named window for SECTION_WINDOW_MS and close it again.
   * Both grids are below the fold; arrivals sits above sales, so arrivals is
   * measured first and sales second. */
  const step = MOBILE ? 220 : 300
  const total = await page.evaluate(() => document.documentElement.scrollHeight)
  const nSteps = Math.ceil(total / step) + 4
  const opened = new Set()
  const closing = new Map() // label -> closeAt (ms, Date.now)

  const crossed = async (sel) => page.evaluate((s) => {
    const el = document.querySelector(s)
    if (!el) return null
    const r = el.getBoundingClientRect()
    return { top: r.top, vh: window.innerHeight }
  }, sel)

  for (let i = 0; i < nSteps; i++) {
    await page.mouse.wheel(0, step)
    const now = Date.now()

    for (const [label, closeAt] of closing) {
      if (now >= closeAt) {
        await page.evaluate((l) => window.__jankClose(l), label)
        closing.delete(label)
      }
    }

    for (const [label, sel] of [['arrivals', ARRIVALS], ['sales', SALES]]) {
      if (opened.has(label)) continue
      const c = await crossed(sel)
      if (c && c.top < c.vh * 0.85) {
        opened.add(label)
        await page.evaluate((l) => window.__jankOpen(l), label)
        closing.set(label, now + SECTION_WINDOW_MS)
      }
    }
    await page.waitForTimeout(26)
  }
  for (const [label] of closing) { await page.evaluate((l) => window.__jankClose(l), label) }
  await page.waitForTimeout(400)

  const after = await client.send('Performance.getMetrics')
  const jank = await page.evaluate(() => window.__jank)
  const M = (r) => Object.fromEntries(r.metrics.map((x) => [x.name, x.value]))
  const a = M(before); const b = M(after)
  const d = {}
  for (const k of Object.keys(b)) if (typeof b[k] === 'number' && typeof a[k] === 'number') d[k] = b[k] - a[k]
  await context.close(); await browser.close()

  const perSection = {}
  for (const [label, w] of Object.entries(jank.windows)) {
    const s = w.samples
    perSection[label] = {
      samples: s.length,
      avgFps: s.length ? +(1000 / (s.reduce((x, y) => x + y, 0) / s.length)).toFixed(1) : 0,
      p50: q(s, 0.5), p90: q(s, 0.9), p95: q(s, 0.95),
      worst: s.length ? +Math.max(...s).toFixed(1) : 0,
      over33: s.filter((f) => f > 33.4).length,
      over50: s.filter((f) => f > 50).length,
      over100: s.filter((f) => f > 100).length,
      longTasks: jank.longTasks.filter(([t, dur]) => t >= w.t0 && t <= (w.t1 ?? w.t0 + SECTION_WINDOW_MS + 500)).length,
      loafBlocking: jank.loaf.filter((e) => e.start >= w.t0 && e.start <= (w.t1 ?? w.t0 + SECTION_WINDOW_MS + 500)).reduce((acc, e) => acc + e.blocking, 0),
    }
  }

  return {
    arm: name, rep,
    arrivals: perSection.arrivals || null,
    sales: perSection.sales || null,
    styleMs: +(d.RecalcStyleDuration * 1000).toFixed(1),
    layoutMs: +(d.LayoutDuration * 1000).toFixed(1),
    scriptMs: +(d.ScriptDuration * 1000).toFixed(1),
    taskMs: +(d.TaskDuration * 1000).toFixed(1),
    recalcStyleCount: d.RecalcStyleCount, layoutCount: d.LayoutCount,
  }
}

const names = (process.env.ARMS ? process.env.ARMS.split(',') : Object.keys(ARMS))
const results = []
for (let rep = 1; rep <= REPS; rep++) {
  for (const name of names) {
    if (!(name in ARMS)) { console.error('unknown arm', name); continue }
    process.stdout.write(`rep${rep} ${name.padEnd(14)} ... `)
    try {
      const r = await run(name, ARMS[name], rep)
      results.push(r)
      const fmt = (s) => s ? `fps=${String(s.avgFps).padStart(5)} p95=${String(s.p95).padStart(6)} worst=${String(s.worst).padStart(7)} >50=${String(s.over50).padStart(2)} >100=${String(s.over100).padStart(2)}` : 'n/a'
      console.log(`arrivals[${fmt(r.arrivals)}] sales[${fmt(r.sales)}] | style=${r.styleMs} layout=${r.layoutMs}`)
    } catch (e) { console.log('FAILED', e.message) }
  }
}
fs.writeFileSync(path.join(OUT, 'arrivals-sale-jank.json'), JSON.stringify(results, null, 2))

const med = (arr) => { const s = arr.filter((x) => typeof x === 'number' && !Number.isNaN(x)).sort((a, b) => a - b); return s.length ? +(s[Math.floor(s.length / 2)]).toFixed(1) : null }
const agg = {}
for (const r of results) { (agg[r.arm] || (agg[r.arm] = [])).push(r) }
console.log(`\n================ MEDIANS (${MOBILE ? 'mobile 390x844 dpr3' : 'desktop 1440x900'}, cpu ${THROTTLE}x) ================`)
const rows = Object.entries(agg).map(([arm, rs]) => {
  const p = (f) => med(rs.map(f))
  const gf = (sec, f) => p((r) => r[sec] ? r[sec][f] : null)
  return {
    arm,
    a_fps: gf('arrivals', 'avgFps'), a_p95: gf('arrivals', 'p95'), a_worst: gf('arrivals', 'worst'), a_over50: gf('arrivals', 'over50'), a_over100: gf('arrivals', 'over100'),
    s_fps: gf('sales', 'avgFps'), s_p95: gf('sales', 'p95'), s_worst: gf('sales', 'worst'), s_over50: gf('sales', 'over50'), s_over100: gf('sales', 'over100'),
    styleMs: p((r) => r.styleMs), layoutMs: p((r) => r.layoutMs),
  }
})
console.table(rows)
const base = rows.find((r) => r.arm === 'baseline')
if (base) {
  console.log('\n-- delta vs baseline (arrivals) --')
  for (const r of rows) {
    if (r.arm === 'baseline') continue
    console.log(`  ${r.arm.padEnd(14)} fps ${((r.a_fps ?? 0) - (base.a_fps ?? 0) >= 0 ? '+' : '')}${((r.a_fps ?? 0) - (base.a_fps ?? 0)).toFixed(1)}  over50 ${(r.a_over50 ?? 0) - (base.a_over50 ?? 0) >= 0 ? '+' : ''}${(r.a_over50 ?? 0) - (base.a_over50 ?? 0)}  worst ${((r.a_worst ?? 0) - (base.a_worst ?? 0)).toFixed(1)}ms`)
  }
}
console.log('\nwrote', path.join(OUT, 'arrivals-sale-jank.json'))

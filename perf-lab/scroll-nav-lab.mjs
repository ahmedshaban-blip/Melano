/* Scroll + navigation perf lab for the three storefront surfaces the user
 * called out: الرئيسية (/), المنتجات (/collection), التخفيضات (/offers).
 *
 * Read-only: no app code is patched. Measures, per page:
 *   - load settle (long tasks, layout/style ms)
 *   - a full-page scroll pass down + up using REAL wheel events
 *     (p50/p95/worst frame, frames >50ms, long tasks inside the scroll window,
 *      layout/recalc-style ms attributed to the scroll window only)
 *   - in-app navigation between the three routes (client-side, so the cost of
 *     the route transition + first paint of the destination is included)
 *   - Long Animation Frame attribution: which script/invoker owned each bad frame
 *
 * Usage: LAB_URL=http://127.0.0.1:4180 node perf-lab/scroll-nav-lab.mjs [reps]
 *        LAB_VIEWPORT=desktop LAB_THROTTLE=1 LAB_TAG=desktop node perf-lab/scroll-nav-lab.mjs 2
 */
import { chromium } from 'playwright'
import fs from 'node:fs'
import path from 'node:path'

const BASE = process.env.LAB_URL || 'http://127.0.0.1:4180'
const REPS = Number(process.argv[2] || 2)
const THROTTLE = Number(process.env.LAB_THROTTLE || 4)
const MOBILE = (process.env.LAB_VIEWPORT || 'mobile') === 'mobile'
const VIEWPORT = MOBILE ? { width: 390, height: 844 } : { width: 1440, height: 900 }
const DPR = MOBILE ? 3 : 1
const OUT = path.resolve('perf-lab/out')
const TAG = process.env.LAB_TAG || (MOBILE ? 'mobile' : 'desktop')
fs.mkdirSync(OUT, { recursive: true })

const UA = MOBILE
  ? 'Mozilla/5.0 (Linux; Android 12; Pixel 5) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Mobile Safari/537.36'
  : 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36'

const PAGES = [
  { name: 'home', url: '/' },
  { name: 'collection', url: '/collection' },
  { name: 'offers', url: '/offers' },
]

const INSTRUMENT = () => {
  const w = window
  w.__lab = {
    frames: [], frameAt: [], longTasks: [], loaf: [], styleWrites: [],
    writesByEl: {}, classWritesByEl: {}, rafId: null, running: false,
    scrollStart: null, scrollEnd: null,
  }
  const L = w.__lab

  try {
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) L.longTasks.push([Math.round(e.startTime), Math.round(e.duration)])
    }).observe({ type: 'longtask', buffered: true })
  } catch { /* unsupported */ }

  // Long Animation Frames: per-frame script attribution (Chrome 123+).
  try {
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) {
        L.loaf.push({
          start: Math.round(e.startTime),
          dur: Math.round(e.duration),
          blocking: Math.round(e.blockingDuration || 0),
          styleAndLayout: e.styleAndLayoutStart
            ? Math.round(e.startTime + e.duration - e.styleAndLayoutStart)
            : 0,
          renderStart: e.renderStart ? Math.round(e.renderStart - e.startTime) : null,
          scripts: (e.scripts || []).slice(0, 5).map((s) => ({
            name: s.name,
            dur: Math.round(s.duration),
            invoker: s.invoker,
            type: s.invokerType,
            source: (s.sourceURL || '').split('/').pop(),
          })),
        })
      }
    }).observe({ type: 'long-animation-frame', buffered: true })
  } catch { /* unsupported */ }

  const key = (el) => {
    const cls = typeof el.className === 'string' && el.className
      ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.')
      : ''
    return `${el.tagName.toLowerCase()}${cls}`
  }
  try {
    new MutationObserver((records) => {
      for (const r of records) {
        if (r.type !== 'attributes') continue
        const k = key(r.target)
        if (r.attributeName === 'style') {
          L.styleWrites.push([Math.round(performance.now()), k])
          L.writesByEl[k] = (L.writesByEl[k] || 0) + 1
        } else if (r.attributeName === 'class') {
          L.classWritesByEl[k] = (L.classWritesByEl[k] || 0) + 1
        }
      }
    }).observe(document.documentElement, {
      subtree: true, attributes: true, attributeFilter: ['style', 'class'],
    })
  } catch { /* unsupported */ }

  let last = performance.now()
  const tick = (t) => {
    if (!L.running) return
    L.frames.push(+(t - last).toFixed(2))
    L.frameAt.push(Math.round(t))
    last = t
    L.rafId = requestAnimationFrame(tick)
  }
  w.__labStartFrames = () => {
    L.running = true
    last = performance.now()
    L.frames = []; L.frameAt = []; L.styleWrites = []; L.writesByEl = {}; L.classWritesByEl = {}
    L.scrollStart = Math.round(performance.now())
    L.rafId = requestAnimationFrame(tick)
  }
  w.__labStopFrames = () => {
    L.running = false
    L.scrollEnd = Math.round(performance.now())
    if (L.rafId) cancelAnimationFrame(L.rafId)
  }
}

function metrics(client) {
  return client.send('Performance.getMetrics').then(({ metrics: m }) => Object.fromEntries(m.map((x) => [x.name, x.value])))
}
const ms = (v) => (typeof v === 'number' ? +(v * 1000).toFixed(1) : v)
function diff(a, b) {
  const o = {}
  for (const k of Object.keys(b)) if (typeof b[k] === 'number' && typeof a[k] === 'number') o[k] = +(b[k] - a[k]).toFixed(4)
  return o
}
const quant = (arr, p) => {
  if (!arr.length) return 0
  const s = [...arr].sort((a, b) => a - b)
  return +s[Math.min(s.length - 1, Math.floor(s.length * p))].toFixed(1)
}

function summarize(frames, frameAt, from, to, longTasks, loaf, writesByEl, classWritesByEl) {
  const total = frames.reduce((a, b) => a + b, 0)
  const inW = (t) => t >= from && t <= to
  const lt = longTasks.filter(([s, d]) => inW(s) || inW(s + d))
  const lf = loaf.filter((e) => inW(e.start) || inW(e.start + e.dur))
  const invokers = {}
  for (const e of lf) {
    for (const s of e.scripts) {
      const k = `${s.type || '?'} :: ${s.invoker || s.name || '?'} :: ${s.source || ''}`
      invokers[k] = (invokers[k] || 0) + s.dur
    }
  }
  return {
    frames: frames.length,
    durationMs: to - from,
    avgFps: frames.length ? +(1000 / (total / frames.length)).toFixed(1) : 0,
    p50: quant(frames, 0.5),
    p90: quant(frames, 0.9),
    p95: quant(frames, 0.95),
    worst: frames.length ? +Math.max(...frames).toFixed(1) : 0,
    over33: frames.filter((f) => f > 33.4).length,
    over50: frames.filter((f) => f > 50).length,
    over100: frames.filter((f) => f > 100).length,
    longTasks: lt.length,
    longTaskTotalMs: lt.reduce((s, [, d]) => s + d, 0),
    worstLongTasks: lt.slice().sort((a, b) => b[1] - a[1]).slice(0, 6),
    loafFrames: lf.length,
    loafBlockingMs: lf.reduce((s, e) => s + e.blocking, 0),
    loafStyleLayoutMs: lf.reduce((s, e) => s + e.styleAndLayout, 0),
    loafWorst: lf.slice().sort((a, b) => b.dur - a.dur).slice(0, 6),
    loafInvokers: Object.entries(invokers).sort((a, b) => b[1] - a[1]).slice(0, 10),
    styleWrites: Object.values(writesByEl).reduce((a, b) => a + b, 0),
    topWriters: Object.entries(writesByEl).sort((a, b) => b[1] - a[1]).slice(0, 12),
    topClassWriters: Object.entries(classWritesByEl).sort((a, b) => b[1] - a[1]).slice(0, 8),
    slowFrames: frames
      .map((d, i) => [frameAt[i] - from, d])
      .filter((x) => x[1] > 50)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 15),
  }
}

function newContext(browser) {
  return browser.newContext({
    viewport: VIEWPORT,
    deviceScaleFactor: DPR,
    isMobile: MOBILE,
    hasTouch: MOBILE,
    serviceWorkers: 'block',
    locale: 'ar-EG',
    userAgent: UA,
  })
}

// Real wheel scrolling: no scrollTo jumps, so the browser runs its normal
// compositor scroll path and any scroll-linked work (Framer useScroll, sticky
// sidebar, IntersectionObservers) is exercised the way a user exercises it.
async function wheelPass(page, height, dir) {
  const step = 220
  const total = Math.ceil(height / step)
  for (let i = 0; i < total; i++) {
    await page.mouse.wheel(0, dir * step)
    await page.waitForTimeout(28)
  }
}

async function runPage(browser, pageDef, rep) {
  const context = await newContext(browser)
  const page = await context.newPage()
  const client = await context.newCDPSession(page)
  await client.send('Performance.enable')
  await client.send('Emulation.setCPUThrottlingRate', { rate: THROTTLE })
  await page.addInitScript(INSTRUMENT)

  const consoleErrors = []
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text().slice(0, 200)) })
  page.on('pageerror', (e) => consoleErrors.push('pageerror: ' + e.message.slice(0, 200)))

  await page.goto(BASE + pageDef.url, { waitUntil: 'load', timeout: 60_000 })
  await page.waitForTimeout(6000)

  const settle = await page.evaluate(() => ({
    nodes: document.querySelectorAll('*').length,
    cards: document.querySelectorAll('.product-card').length,
    images: document.querySelectorAll('img').length,
    imagesLoaded: [...document.querySelectorAll('img')].filter((i) => i.complete && i.naturalWidth > 0).length,
    height: document.documentElement.scrollHeight,
    infinite: !!document.querySelector('.load-more-container'),
    parallax: !!document.querySelector('.home-hero picture[style*="translate"]'),
  }))

  await page.evaluate(() => { window.__lab.longTasks = []; window.__lab.loaf = [] })
  const m0 = await metrics(client)
  await page.evaluate(() => window.__labStartFrames())

  await wheelPass(page, settle.height, 1)
  await page.waitForTimeout(250)
  await wheelPass(page, settle.height, -1)
  await page.waitForTimeout(400)

  await page.evaluate(() => window.__labStopFrames())
  const m1 = await metrics(client)
  const lab = await page.evaluate(() => ({
    frames: window.__lab.frames,
    frameAt: window.__lab.frameAt,
    longTasks: window.__lab.longTasks,
    loaf: window.__lab.loaf,
    writesByEl: window.__lab.writesByEl,
    classWritesByEl: window.__lab.classWritesByEl,
    scrollStart: window.__lab.scrollStart,
    scrollEnd: window.__lab.scrollEnd,
  }))
  const d = diff(m0, m1)
  const scroll = {
    ...summarize(lab.frames, lab.frameAt, lab.scrollStart, lab.scrollEnd, lab.longTasks, lab.loaf, lab.writesByEl, lab.classWritesByEl),
    layoutMs: ms(d.LayoutDuration),
    styleMs: ms(d.RecalcStyleDuration),
    scriptMs: ms(d.ScriptDuration),
    taskMs: ms(d.TaskDuration),
    layoutCount: d.LayoutCount,
    recalcStyleCount: d.RecalcStyleCount,
  }

  await context.close()
  return { page: pageDef.name, url: pageDef.url, rep, settle, scroll, consoleErrors: consoleErrors.slice(0, 8) }
}

async function runNavigation(browser, rep) {
  const context = await newContext(browser)
  const page = await context.newPage()
  const client = await context.newCDPSession(page)
  await client.send('Performance.enable')
  await client.send('Emulation.setCPUThrottlingRate', { rate: THROTTLE })
  await page.addInitScript(INSTRUMENT)

  await page.goto(BASE + '/', { waitUntil: 'load', timeout: 60_000 })
  await page.waitForTimeout(6000)

  const hops = [
    { label: 'home->collection', from: '/', to: '/collection' },
    { label: 'collection->offers', from: '/collection', to: '/offers' },
    { label: 'offers->home', from: '/offers', to: '/' },
    { label: 'home->offers', from: '/', to: '/offers' },
    { label: 'offers->collection', from: '/offers', to: '/collection' },
    { label: 'collection->home', from: '/collection', to: '/' },
  ]

  const results = []
  for (const hop of hops) {
    const nowPath = new URL(page.url()).pathname
    if (nowPath !== hop.from) {
      await page.goto(BASE + hop.from, { waitUntil: 'load' })
      await page.waitForTimeout(3000)
    }
    await page.evaluate(() => { window.__lab.longTasks = []; window.__lab.loaf = [] })
    const before = await metrics(client)
    const t0 = Date.now()
    await page.evaluate(() => window.__labStartFrames())
    await page.click(`a[href="${hop.to}"]`, { timeout: 5000 }).catch(() => {})
    await page.waitForTimeout(3500)
    await page.evaluate(() => window.__labStopFrames())
    const after = await metrics(client)
    const lab = await page.evaluate(() => ({
      frames: window.__lab.frames,
      frameAt: window.__lab.frameAt,
      longTasks: window.__lab.longTasks,
      loaf: window.__lab.loaf,
      writesByEl: window.__lab.writesByEl,
      classWritesByEl: window.__lab.classWritesByEl,
      scrollStart: window.__lab.scrollStart,
      scrollEnd: window.__lab.scrollEnd,
    }))
    const d = diff(before, after)
    const s = summarize(lab.frames, lab.frameAt, lab.scrollStart, lab.scrollEnd, lab.longTasks, lab.loaf, lab.writesByEl, lab.classWritesByEl)
    results.push({
      ...hop,
      wallMs: Date.now() - t0,
      ...s,
      layoutMs: ms(d.LayoutDuration),
      styleMs: ms(d.RecalcStyleDuration),
      scriptMs: ms(d.ScriptDuration),
      taskMs: ms(d.TaskDuration),
      settledUrl: new URL(page.url()).pathname,
    })
  }

  await context.close()
  return results
}

const browser = await chromium.launch()
const pages = []
const navs = []
for (let rep = 1; rep <= REPS; rep++) {
  for (const p of PAGES) {
    process.stdout.write(`rep${rep} scroll ${p.name.padEnd(11)} ... `)
    const r = await runPage(browser, p, rep)
    console.log(`fps=${r.scroll.avgFps} p95=${r.scroll.p95}ms worst=${r.scroll.worst}ms >50=${r.scroll.over50} longTasks=${r.scroll.longTasks}(${r.scroll.longTaskTotalMs}ms) layout=${r.scroll.layoutMs}ms style=${r.scroll.styleMs}ms writes=${r.scroll.styleWrites} cards=${r.settle.cards}`)
    pages.push(r)
  }
  process.stdout.write(`rep${rep} navigation ... `)
  const n = await runNavigation(browser, rep)
  console.log(n.map((x) => `${x.label} ${x.wallMs}ms worst=${x.worst}ms`).join(' | '))
  navs.push({ rep, hops: n })
}
await browser.close()

const med = (arr) => {
  const s = arr.filter((v) => typeof v === 'number').sort((a, b) => a - b)
  return s.length ? +(s[Math.floor(s.length / 2)]).toFixed(1) : null
}
const pageSummary = PAGES.map((p) => {
  const rs = pages.filter((r) => r.page === p.name)
  const pick = (f) => med(rs.map(f).filter((v) => v != null))
  return {
    page: p.name,
    nodes: pick((r) => r.settle.nodes),
    cards: pick((r) => r.settle.cards),
    pageHeight: pick((r) => r.settle.height),
    infiniteScroll: rs[0]?.settle.infinite,
    parallax: rs[0]?.settle.parallax,
    scrollFps: pick((r) => r.scroll.avgFps),
    p50: pick((r) => r.scroll.p50),
    p95: pick((r) => r.scroll.p95),
    worst: pick((r) => r.scroll.worst),
    over50: pick((r) => r.scroll.over50),
    over100: pick((r) => r.scroll.over100),
    longTasks: pick((r) => r.scroll.longTasks),
    longTaskMs: pick((r) => r.scroll.longTaskTotalMs),
    loafBlockingMs: pick((r) => r.scroll.loafBlockingMs),
    loafStyleLayoutMs: pick((r) => r.scroll.loafStyleLayoutMs),
    layoutMs: pick((r) => r.scroll.layoutMs),
    styleMs: pick((r) => r.scroll.styleMs),
    scriptMs: pick((r) => r.scroll.scriptMs),
    styleWrites: pick((r) => r.scroll.styleWrites),
  }
})

const navSummary = navs[0]?.hops.map((h, i) => ({
  hop: h.label,
  wallMs: med(navs.map((n) => n.hops[i]?.wallMs)),
  worstFrame: med(navs.map((n) => n.hops[i]?.worst)),
  over50: med(navs.map((n) => n.hops[i]?.over50)),
  longTasks: med(navs.map((n) => n.hops[i]?.longTasks)),
  longTaskMs: med(navs.map((n) => n.hops[i]?.longTaskTotalMs)),
  loafBlockingMs: med(navs.map((n) => n.hops[i]?.loafBlockingMs)),
  layoutMs: med(navs.map((n) => n.hops[i]?.layoutMs)),
  styleMs: med(navs.map((n) => n.hops[i]?.styleMs)),
  scriptMs: med(navs.map((n) => n.hops[i]?.scriptMs)),
})) || []

const out = { tag: TAG, base: BASE, throttle: THROTTLE, reps: REPS, viewport: VIEWPORT, pageSummary, navSummary, pages, navs }
fs.writeFileSync(path.join(OUT, `scroll-nav-${TAG}.json`), JSON.stringify(out, null, 2))

console.log(`\n================ SCROLL ${TAG} (medians, cpu ${THROTTLE}x, ${VIEWPORT.width}x${VIEWPORT.height}) ================`)
console.table(pageSummary)
console.log(`\n================ NAVIGATION ${TAG} (medians) ================`)
console.table(navSummary)
console.log('\n-- top style writers during scroll (rep1) --')
for (const p of pages.filter((r) => r.rep === 1)) {
  console.log(`  [${p.page}]`, p.scroll.topWriters.map(([el, n]) => `${el}:${n}`).join(', ') || '(none)')
}
console.log('\n-- top class writers during scroll (rep1) --')
for (const p of pages.filter((r) => r.rep === 1)) {
  console.log(`  [${p.page}]`, p.scroll.topClassWriters.map(([el, n]) => `${el}:${n}`).join(', ') || '(none)')
}
console.log('\n-- LoAF invokers during scroll (rep1, ms) --')
for (const p of pages.filter((r) => r.rep === 1)) {
  console.log(`  [${p.page}]`, JSON.stringify(p.scroll.loafInvokers.slice(0, 6)))
}
console.log('\n-- worst scroll frames (ms from scroll start) --')
for (const p of pages.filter((r) => r.rep === 1)) {
  console.log(`  [${p.page}]`, JSON.stringify(p.scroll.slowFrames.slice(0, 8)))
}
console.log('\nwrote', path.join(OUT, `scroll-nav-${TAG}.json`))

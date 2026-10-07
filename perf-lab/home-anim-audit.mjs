// Home-page animation audit: Inspect (DOM/animations), Network, Performance.
// Usage: node perf-lab/home-anim-audit.mjs [runs=3]
// Needs a production preview on http://127.0.0.1:4173 (vite build && vite preview).
import { chromium } from '@playwright/test'
import fs from 'node:fs'
import path from 'node:path'

const BASE = process.env.BASE_URL || 'http://127.0.0.1:4173'
const RUNS = Number(process.argv[2] || 3)
const OUT = path.resolve('perf-lab/out')
fs.mkdirSync(OUT, { recursive: true })

const SCENARIOS = [
  { name: 'mobile-4xCPU-4G', viewport: { width: 390, height: 844 }, dpr: 3, mobile: true, cpu: 4,
    net: { latency: 150, downloadThroughput: (9 * 1024 * 1024) / 8, uploadThroughput: (1.5 * 1024 * 1024) / 8 } },
  { name: 'mobile-noThrottle', viewport: { width: 390, height: 844 }, dpr: 3, mobile: true, cpu: 1, net: null },
  { name: 'desktop-noThrottle', viewport: { width: 1366, height: 768 }, dpr: 1, mobile: false, cpu: 1, net: null },
]

// Injected before any page script: records frames, long tasks, LCP, CLS, and hero/splash timeline.
const INIT = () => {
  const t0 = performance.timeOrigin
  const w = window
  w.__audit = { frames: [], longTasks: [], lcp: [], cls: 0, shifts: [], marks: {}, heroSamples: [] }
  const A = w.__audit
  let last = performance.now()
  const loop = (now) => {
    A.frames.push([Math.round(now), Math.round((now - last) * 10) / 10])
    last = now
    if (now < 9000) requestAnimationFrame(loop)
  }
  requestAnimationFrame(loop)
  try {
    new PerformanceObserver((l) => l.getEntries().forEach((e) => A.longTasks.push([Math.round(e.startTime), Math.round(e.duration)])))
      .observe({ type: 'longtask', buffered: true })
    new PerformanceObserver((l) => l.getEntries().forEach((e) => A.lcp.push({ t: Math.round(e.startTime), size: e.size, el: e.element ? (e.element.tagName + '.' + (e.element.className || '')).slice(0, 80) : null, url: e.url || null })))
      .observe({ type: 'largest-contentful-paint', buffered: true })
    new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) { A.cls += e.value; A.shifts.push([Math.round(e.startTime), +e.value.toFixed(4), (e.sources || []).map((s) => s.node && (s.node.tagName + '.' + (s.node.className || '')).slice(0, 60))]) } }))
      .observe({ type: 'layout-shift', buffered: true })
    new PerformanceObserver((l) => l.getEntries().forEach((e) => { A.marks[e.name] = Math.round(e.startTime) }))
      .observe({ type: 'paint', buffered: true })
  } catch { /* unsupported */ }
  const mo = new MutationObserver(() => {
    const now = Math.round(performance.now())
    const intro = document.querySelector('.melano-home-intro')
    if (intro && A.marks.introIn == null) A.marks.introIn = now
    if (!intro && A.marks.introIn != null && A.marks.introOut == null) A.marks.introOut = now
    if (document.querySelector('.home-hero__content h1') && A.marks.h1InDom == null) A.marks.h1InDom = now
  })
  mo.observe(document, { childList: true, subtree: true })
  // Sample hero element transforms/opacity each frame to see the entrance curve.
  const sample = () => {
    const h1 = document.querySelector('.home-hero__content h1')
    const p = document.querySelector('.home-hero__content p')
    if (h1) {
      const r = h1.getBoundingClientRect()
      A.heroSamples.push([Math.round(performance.now()), Math.round(r.left), p ? +getComputedStyle(p).opacity : null])
    }
    if (performance.now() < 6000) requestAnimationFrame(sample)
  }
  requestAnimationFrame(sample)
  void t0
}

const median = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : null }

async function runOnce(browser, sc, runIdx) {
  const context = await browser.newContext({ viewport: sc.viewport, deviceScaleFactor: sc.dpr, isMobile: sc.mobile, hasTouch: sc.mobile, serviceWorkers: 'block', locale: 'ar-EG' })
  const page = await context.newPage()
  await page.addInitScript(INIT)
  const cdp = await context.newCDPSession(page)
  await cdp.send('Network.enable')
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true })
  if (sc.net) await cdp.send('Network.emulateNetworkConditions', { offline: false, ...sc.net })
  if (sc.cpu > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: sc.cpu })
  await cdp.send('Performance.enable')

  const reqs = new Map()
  cdp.on('Network.requestWillBeSent', (e) => reqs.set(e.requestId, { url: e.request.url, type: e.type, start: e.timestamp, prio: e.request.initialPriority, blocking: e.request.isLinkPreload ? 'preload' : undefined }))
  cdp.on('Network.responseReceived', (e) => { const r = reqs.get(e.requestId); if (r) { r.status = e.response.status; r.mime = e.response.mimeType; r.type = e.type; r.protocol = e.response.protocol } })
  cdp.on('Network.loadingFinished', (e) => { const r = reqs.get(e.requestId); if (r) { r.end = e.timestamp; r.bytes = e.encodedDataLength } })
  cdp.on('Network.loadingFailed', (e) => { const r = reqs.get(e.requestId); if (r) { r.failed = e.errorText; r.end = e.timestamp } })

  const consoleErrors = []
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') consoleErrors.push(`${m.type()}: ${m.text().slice(0, 200)}`) })
  page.on('pageerror', (e) => consoleErrors.push(`pageerror: ${e.message.slice(0, 200)}`))

  const traceFile = path.join(OUT, `audit-trace-${sc.name}-${runIdx}.json`)
  const doTrace = runIdx === 0
  if (doTrace) {
    await browser.startTracing(page, { path: traceFile, screenshots: true, categories: ['devtools.timeline', 'disabled-by-default-devtools.timeline', 'disabled-by-default-devtools.timeline.frame', 'blink.user_timing', 'loading', 'disabled-by-default-devtools.screenshot'] })
  }

  await page.goto(BASE + '/', { waitUntil: 'load', timeout: 60_000 })
  const navStart = await page.evaluate(() => performance.timeOrigin)
  await page.waitForFunction(() => !document.querySelector('.melano-home-intro') && document.querySelector('.home-hero__content h1'), null, { timeout: 20_000 })
  await page.waitForTimeout(3500) // let the entrance + reveals settle
  if (doTrace) await browser.stopTracing()

  const audit = await page.evaluate(() => window.__audit)
  const nav = await page.evaluate(() => { const n = performance.getEntriesByType('navigation')[0]; return { ttfb: Math.round(n.responseStart), dcl: Math.round(n.domContentLoadedEventEnd), load: Math.round(n.loadEventEnd) } })
  const { metrics } = await cdp.send('Performance.getMetrics')
  const M = Object.fromEntries(metrics.map((m) => [m.name, m.value]))

  // Inspect: what is animating / promoted after load
  const inspect = await page.evaluate(() => {
    const anims = document.getAnimations().map((a) => ({
      name: a.animationName || a.constructor.name,
      target: a.effect && a.effect.target ? (a.effect.target.tagName + '.' + (a.effect.target.className || '')).slice(0, 70) : null,
      state: a.playState,
      iterations: a.effect && a.effect.getTiming ? a.effect.getTiming().iterations : null,
    }))
    const willChange = [...document.querySelectorAll('*')].filter((el) => { const v = getComputedStyle(el).willChange; return v && v !== 'auto' }).map((el) => (el.tagName + '.' + (el.className || '')).slice(0, 70) + ' -> ' + getComputedStyle(el).willChange)
    const h1 = document.querySelector('.home-hero__content h1')
    const cs = h1 && getComputedStyle(h1)
    return {
      domNodes: document.getElementsByTagName('*').length,
      runningAnimations: anims.filter((a) => a.state === 'running'),
      infiniteRunning: anims.filter((a) => a.state === 'running' && a.iterations === Infinity),
      willChange,
      h1: cs ? { font: cs.fontFamily.split(',')[0], weight: cs.fontWeight, transform: cs.transform } : null,
      fontsLoaded: [...document.fonts].filter((f) => f.status === 'loaded').map((f) => `${f.family} ${f.weight}`),
      hScroll: document.documentElement.scrollWidth > document.documentElement.clientWidth,
    }
  })

  const t0 = Math.min(...[...reqs.values()].map((r) => r.start))
  const network = [...reqs.values()].map((r) => ({
    url: r.url.replace(BASE, '').slice(0, 110), type: r.type, status: r.status, prio: r.prio,
    startMs: Math.round((r.start - t0) * 1000), durMs: r.end ? Math.round((r.end - r.start) * 1000) : null,
    kb: r.bytes != null ? +(r.bytes / 1024).toFixed(1) : null, failed: r.failed,
  })).sort((a, b) => a.startMs - b.startMs)

  // Frames inside the animation window: from intro out (or h1) to +2.5s
  const winStart = (audit.marks.introOut ?? audit.marks.h1InDom ?? 0) - 400
  const winEnd = winStart + 2900
  const winFrames = audit.frames.filter(([t]) => t >= winStart && t <= winEnd)
  const deltas = winFrames.map(([, d]) => d)
  const animWindow = {
    from: winStart, to: winEnd, frames: deltas.length,
    fps: deltas.length ? +(1000 / (deltas.reduce((a, b) => a + b, 0) / deltas.length)).toFixed(1) : null,
    worstFrame: deltas.length ? Math.max(...deltas) : null,
    janky33: deltas.filter((d) => d > 33.4).length,
    janky50: deltas.filter((d) => d > 50).length,
    longTasksInWindow: audit.longTasks.filter(([s, d]) => s + d >= winStart && s <= winEnd),
  }

  await context.close()
  return {
    scenario: sc.name, run: runIdx, navStart, nav,
    marks: audit.marks, lcp: audit.lcp.at(-1), lcpAll: audit.lcp, cls: +audit.cls.toFixed(4), shifts: audit.shifts,
    longTasks: audit.longTasks, totalBlocking: audit.longTasks.reduce((s, [, d]) => s + Math.max(0, d - 50), 0),
    animWindow, heroSamples: audit.heroSamples,
    perf: { LayoutMs: Math.round(M.LayoutDuration * 1000), RecalcStyleMs: Math.round(M.RecalcStyleDuration * 1000), ScriptMs: Math.round(M.ScriptDuration * 1000), TaskMs: Math.round(M.TaskDuration * 1000), LayoutCount: M.LayoutCount, RecalcStyleCount: M.RecalcStyleCount, JSHeapMB: +(M.JSHeapUsedSize / 1048576).toFixed(1), Nodes: M.Nodes },
    network: { count: network.length, totalKB: +network.reduce((s, r) => s + (r.kb || 0), 0).toFixed(1), failed: network.filter((r) => r.failed || (r.status && r.status >= 400)), list: network },
    inspect, consoleErrors, traceFile: doTrace ? traceFile : null,
  }
}

// Summarise a trace: main-thread event totals within the animation window.
function summariseTrace(file, winFromMs, winToMs) {
  if (!file || !fs.existsSync(file)) return null
  const raw = JSON.parse(fs.readFileSync(file, 'utf8'))
  const events = raw.traceEvents || raw
  const navEv = events.find((e) => e.name === 'navigationStart' || e.name === 'NavigationStart' || (e.name === 'TracingStartedInBrowser'))
  const base = navEv ? navEv.ts : Math.min(...events.filter((e) => e.ts).map((e) => e.ts))
  const names = ['Layout', 'UpdateLayoutTree', 'Paint', 'RasterTask', 'FunctionCall', 'EvaluateScript', 'v8.compile', 'ParseHTML', 'Commit', 'PrePaint', 'Layerize', 'HitTest', 'GPUTask', 'FireAnimationFrame', 'TimerFire', 'EventDispatch', 'ParseAuthorStyleSheet', 'Decode Image', 'ImageDecodeTask']
  const totals = {}
  const all = {}
  for (const e of events) {
    if (e.ph !== 'X' || !e.dur || !names.includes(e.name)) continue
    const t = (e.ts - base) / 1000
    all[e.name] = (all[e.name] || 0) + e.dur / 1000
    if (t >= winFromMs && t <= winToMs) totals[e.name] = (totals[e.name] || 0) + e.dur / 1000
  }
  const round = (o) => Object.fromEntries(Object.entries(o).sort((a, b) => b[1] - a[1]).map(([k, v]) => [k, Math.round(v)]))
  const bigLayouts = events.filter((e) => e.ph === 'X' && e.name === 'Layout' && e.dur > 20000).map((e) => ({ atMs: Math.round((e.ts - base) / 1000), ms: Math.round(e.dur / 1000), dirty: e.args?.beginData?.dirtyObjects, total: e.args?.beginData?.totalObjects }))
  return { inWindow: round(totals), wholeLoad: round(all), bigLayouts }
}

const browser = await chromium.launch({ args: ['--enable-features=NetworkService'] })
const results = []
for (const sc of SCENARIOS) {
  for (let i = 0; i < RUNS; i++) {
    process.stdout.write(`${sc.name} run ${i + 1}/${RUNS}... `)
    const r = await runOnce(browser, sc, i)
    if (r.traceFile) r.trace = summariseTrace(r.traceFile, r.animWindow.from, r.animWindow.to)
    results.push(r)
    console.log(`introOut=${r.marks.introOut} lcp=${r.lcp?.t} fps=${r.animWindow.fps} worst=${r.animWindow.worstFrame} jank>50=${r.animWindow.janky50}`)
  }
}
await browser.close()

const summary = SCENARIOS.map((sc) => {
  const rs = results.filter((r) => r.scenario === sc.name)
  const pick = (f) => median(rs.map(f).filter((v) => v != null))
  return {
    scenario: sc.name,
    FCP: pick((r) => r.marks['first-contentful-paint']),
    introIn: pick((r) => r.marks.introIn), introOut: pick((r) => r.marks.introOut),
    LCP: pick((r) => r.lcp?.t), LCPel: rs[0].lcp?.el, CLS: pick((r) => r.cls),
    TBT: pick((r) => r.totalBlocking), longTasks: pick((r) => r.longTasks.length),
    animFps: pick((r) => r.animWindow.fps), animWorstFrame: pick((r) => r.animWindow.worstFrame),
    animJank50: pick((r) => r.animWindow.janky50), animLongTasks: pick((r) => r.animWindow.longTasksInWindow.length),
    LayoutMs: pick((r) => r.perf.LayoutMs), RecalcStyleMs: pick((r) => r.perf.RecalcStyleMs), ScriptMs: pick((r) => r.perf.ScriptMs),
    requests: pick((r) => r.network.count), totalKB: pick((r) => r.network.totalKB),
  }
})

const outFile = path.join(OUT, 'home-anim-audit.json')
fs.writeFileSync(outFile, JSON.stringify({ summary, results }, null, 2))
console.log('\nSUMMARY (medians)')
console.table(summary)
console.log('written', outFile)

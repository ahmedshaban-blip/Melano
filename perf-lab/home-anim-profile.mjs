/* Diagnostics harness: measures the Home page animation cost in a real browser.
   Read-only w.r.t. the app; writes JSON + CPU profile to perf-lab/out/. */
import { chromium } from 'playwright'
import fs from 'node:fs'
import path from 'node:path'

const BASE = process.env.PROFILE_URL || 'http://127.0.0.1:4173'
const OUT = path.resolve('perf-lab/out')
fs.mkdirSync(OUT, { recursive: true })

const INSTRUMENT = () => {
  const w = window
  w.__perf = {
    longTasks: [],
    frames: [],
    styleWrites: 0,
    styleWritesByElement: new Map(),
    stylePropsByElement: new Map(),
    starts: [],
  }
  try {
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) w.__perf.longTasks.push({ start: e.startTime, dur: e.duration })
    }).observe({ entryTypes: ['longtask'] })
  } catch { /* unsupported */ }

  // Long Animation Frames (Chrome 123+): script attribution per bad frame.
  try {
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) {
        w.__perf.starts.push({
          start: e.startTime,
          dur: e.duration,
          blocking: e.blockingDuration,
          styleAndLayout: e.styleAndLayoutStart ? e.startTime + e.duration - e.styleAndLayoutStart : 0,
          scripts: (e.scripts || []).slice(0, 4).map((s) => ({
            name: s.name, dur: s.duration, invoker: s.invoker, type: s.invokerType, source: (s.sourceURL || '').split('/').pop(),
          })),
        })
      }
    }).observe({ type: 'long-animation-frame', buffered: true })
  } catch { /* unsupported */ }

  const key = (el) => {
    const cls = typeof el.className === 'string' && el.className ? '.' + el.className.trim().split(/\s+/).slice(0, 3).join('.') : ''
    return `${el.tagName.toLowerCase()}${cls}`
  }

  new MutationObserver((records) => {
    for (const r of records) {
      if (r.type !== 'attributes') continue
      const el = r.target
      w.__perf.styleWrites++
      const k = key(el)
      w.__perf.styleWritesByElement.set(k, (w.__perf.styleWritesByElement.get(k) || 0) + 1)
      const st = el.getAttribute('style') || ''
      const props = st.split(';').map((p) => p.split(':')[0].trim()).filter(Boolean).join(',')
      w.__perf.stylePropsByElement.set(k, props)
    }
  }).observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ['style', 'class'] })

  w.__perfStartFrameLoop = () => {
    w.__perf.running = true
    let last = performance.now()
    const tick = (t) => {
      const d = t - last
      last = t
      w.__perf.frames.push(d)
      if (w.__perf.running) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }
  w.__perfStartFrameLoop()
}

function perfMetrics(client) {
  return client.send('Performance.getMetrics').then(({ metrics }) => Object.fromEntries(metrics.map((m) => [m.name, m.value])))
}
function diffMetrics(a, b) {
  const out = {}
  for (const k of Object.keys(b)) {
    if (typeof b[k] === 'number' && typeof a[k] === 'number') out[k] = +(b[k] - a[k]).toFixed(4)
  }
  return out
}
function pick(m) {
  const keys = ['TaskDuration', 'ScriptDuration', 'LayoutDuration', 'RecalcStyleDuration', 'LayoutCount', 'RecalcStyleCount', 'JSHeapUsedSize', 'Nodes', 'Documents', 'Frames']
  const o = {}
  for (const k of keys) {
    if (!(k in m)) continue
    const us = k.endsWith('Duration') || k === 'JSHeapUsedSize'
    o[k] = +(m[k] * (us ? 1000 : 1)).toFixed(1)
  }
  return o
}
function countBy(arr, fn) {
  const o = {}
  for (const x of arr) { const k = fn(x); o[k] = (o[k] || 0) + 1 }
  return o
}

const browser = await chromium.launch()
const report = {}

async function phase(name, { url, throttle = 4, reducedMotion = 'no-preference', viewport, action = 'scroll', settleMs = 7000, profile = false }) {
  const context = await browser.newContext({
    viewport: viewport || { width: 390, height: 844 },
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
    reducedMotion,
    userAgent: 'Mozilla/5.0 (Linux; Android 12; Pixel 5) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Mobile Safari/537.36',
  })
  const page = await context.newPage()
  const client = await context.newCDPSession(page)
  await client.send('Performance.enable')
  await client.send('Emulation.setCPUThrottlingRate', { rate: throttle })
  await page.addInitScript(INSTRUMENT)

  const consoleErrors = []
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()) })
  const requests = []
  page.on('response', (r) => requests.push({ url: r.url().slice(0, 200), status: r.status(), type: r.request().resourceType() }))

  const m0 = await perfMetrics(client)
  const t0 = Date.now()
  if (profile) { await client.send('Profiler.enable'); await client.send('Profiler.start') }

  await page.goto(url, { waitUntil: 'domcontentloaded' })
  const domContentLoaded = Date.now() - t0
  await page.waitForTimeout(settleMs)

  const afterLoad = await page.evaluate(() => {
    const p = window.__perf
    const frames = p.frames
    const s = [...frames].sort((a, b) => a - b)
    const q = (pp) => (s.length ? s[Math.min(s.length - 1, Math.floor(s.length * pp))] : 0)
    const total = frames.reduce((a, b) => a + b, 0)
    return {
      longTasks: p.longTasks.length,
      longTaskTotalMs: Math.round(p.longTasks.reduce((a, t) => a + t.dur, 0)),
      worstLongTasks: p.longTasks.slice().sort((a, b) => b.dur - a.dur).slice(0, 8).map((t) => ({ at: Math.round(t.start), ms: Math.round(t.dur) })),
      frames: frames.length,
      avgFps: frames.length ? +(1000 / (total / frames.length)).toFixed(1) : 0,
      p95Frame: +q(0.95).toFixed(1),
      worstFrame: s.length ? +Math.max(...frames).toFixed(1) : 0,
      framesOver50ms: frames.filter((f) => f > 50).length,
      styleWrites: p.styleWrites,
      topStyleWriters: [...p.styleWritesByElement.entries()].sort((a, b) => b[1] - a[1]).slice(0, 20),
      styleProps: [...p.stylePropsByElement.entries()].slice(0, 25),
      longAnimationFrames: p.starts.slice().sort((a, b) => b.dur - a.dur).slice(0, 12),
      animatedElements: document.querySelectorAll('.app-route-transition [style*="transform"], .app-route-transition [style*="opacity"]').length,
      totalElements: document.querySelectorAll('*').length,
      nav: (() => {
        const n = performance.getEntriesByType('navigation')[0]
        return n ? { domInteractive: Math.round(n.domInteractive), domContentLoaded: Math.round(n.domContentLoadedEventEnd), load: Math.round(n.loadEventEnd) } : null
      })(),
      lcp: (() => {
        const e = performance.getEntriesByType('largest-contentful-paint')
        return e.length ? { start: Math.round(e[e.length - 1].startTime), size: e[e.length - 1].size, el: e[e.length - 1].element ? e[e.length - 1].element.tagName : null } : null
      })(),
      fpsTimeline: frames.map((f) => Math.round(f)).slice(0, 400),
    }
  })
  const loadMetrics = diffMetrics(m0, await perfMetrics(client))

  await page.evaluate(() => {
    const p = window.__perf
    p.longTasks = []; p.frames = []; p.styleWrites = 0; p.styleWritesByElement = new Map(); p.starts = []
  })
  const ms0 = await perfMetrics(client)
  const scrollStart = Date.now()
  if (action === 'scroll') {
    const height = await page.evaluate(() => document.body.scrollHeight)
    for (let y = 0; y <= height; y += 400) {
      await page.evaluate((yy) => window.scrollTo({ top: yy, behavior: 'instant' }), y)
      await page.waitForTimeout(60)
    }
    await page.waitForTimeout(400)
    for (let y = height; y >= 0; y -= 400) {
      await page.evaluate((yy) => window.scrollTo({ top: yy, behavior: 'instant' }), y)
      await page.waitForTimeout(60)
    }
    await page.waitForTimeout(600)
  }
  const scrollMs = Date.now() - scrollStart
  const scrollMetrics = diffMetrics(ms0, await perfMetrics(client))
  const afterScroll = await page.evaluate(() => {
    const p = window.__perf
    const frames = p.frames
    const s = [...frames].sort((a, b) => a - b)
    const q = (pp) => (s.length ? s[Math.min(s.length - 1, Math.floor(s.length * pp))] : 0)
    const total = frames.reduce((a, b) => a + b, 0)
    return {
      frames: frames.length,
      avgFps: frames.length ? +(1000 / (total / frames.length)).toFixed(1) : 0,
      p50: +q(0.5).toFixed(1), p95: +q(0.95).toFixed(1), worst: s.length ? +Math.max(...frames).toFixed(1) : 0,
      framesOver50ms: frames.filter((f) => f > 50).length,
      pctOver50: frames.length ? +((frames.filter((f) => f > 50).length / frames.length) * 100).toFixed(1) : 0,
      longTasks: p.longTasks.length,
      longTaskTotalMs: Math.round(p.longTasks.reduce((a, t) => a + t.dur, 0)),
      worstLongTasks: p.longTasks.slice().sort((a, b) => b.dur - a.dur).slice(0, 10).map((t) => ({ at: Math.round(t.start), ms: Math.round(t.dur) })),
      styleWrites: p.styleWrites,
      topStyleWriters: [...p.styleWritesByElement.entries()].sort((a, b) => b[1] - a[1]).slice(0, 20),
      longAnimationFrames: p.starts.slice().sort((a, b) => b.dur - a.dur).slice(0, 12),
    }
  })

  let cpuProfile = null
  if (profile) {
    const { profile: prof } = await client.send('Profiler.stop')
    fs.writeFileSync(path.join(OUT, `cpu-${name}.json`), JSON.stringify(prof))
    const nodes = new Map(prof.nodes.map((n) => [n.id, n]))
    const self = new Map()
    const dt = prof.timeDeltas || []
    const samples = prof.samples || []
    for (let i = 0; i < samples.length; i++) {
      const n = nodes.get(samples[i])
      if (!n) continue
      const cf = n.callFrame
      const name2 = `${cf.functionName || '(anon)'} @ ${(cf.url || '').split('/').slice(-1)[0]}:${cf.lineNumber + 1}`
      self.set(name2, (self.get(name2) || 0) + (dt[i] || 0))
    }
    cpuProfile = [...self.entries()].sort((a, b) => b[1] - a[1]).slice(0, 40).map(([n, us]) => ({ name: n, ms: +(us / 1000).toFixed(1) }))
  }

  report[name] = {
    url, throttle, reducedMotion, viewport: viewport || { width: 390, height: 844 },
    domContentLoadedMs: domContentLoaded,
    loadPhase: { ...afterLoad, metrics: pick(loadMetrics) },
    scrollPhase: { durationMs: scrollMs, ...afterScroll, metrics: pick(scrollMetrics) },
    requests: { total: requests.length, byType: countBy(requests, (r) => r.type), failures: requests.filter((r) => r.status >= 400).slice(0, 10) },
    consoleErrors: consoleErrors.slice(0, 10),
    cpuProfile,
  }
  await context.close()
}

try {
  await phase('mobile-4x-home', { url: BASE + '/', profile: true })
  await phase('mobile-1x-home', { url: BASE + '/', throttle: 1, profile: true })
  await phase('desktop-4x-home', { url: BASE + '/', viewport: { width: 1440, height: 900 }, throttle: 4 })
  await phase('mobile-4x-home-reduced-motion', { url: BASE + '/', throttle: 4, reducedMotion: 'reduce' })
  await phase('mobile-4x-control-collection', { url: BASE + '/collection', throttle: 4 })
} catch (err) {
  report.error = String((err && err.stack) || err)
}

fs.writeFileSync(path.join(OUT, 'home-anim-profile.json'), JSON.stringify(report, null, 2))
await browser.close()
console.log('wrote', path.join(OUT, 'home-anim-profile.json'))

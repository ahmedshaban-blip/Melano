/* Chrome-trace analyzer for the Home page entrance.
 *
 * Captures devtools.timeline (+ Layout/Paint/Raster/Composite), the per-frame
 * style-write timeline, and the animation start/stop timeline, then aggregates:
 *   - which trace events own the frame budget, in the entrance window vs after
 *   - which invalidation stacks forced each Layout / UpdateLayoutTree
 *   - which elements are animated, when, and how long each takes
 *
 * Usage: node perf-lab/trace-lab.mjs [label]
 */
import { chromium } from 'playwright'
import fs from 'node:fs'
import path from 'node:path'

const BASE = process.env.LAB_URL || 'http://127.0.0.1:4174'
const OUT = path.resolve('perf-lab/out')
fs.mkdirSync(OUT, { recursive: true })
const LABEL = process.argv[2] || 'trace'

const INSTRUMENT = () => {
  const lab = { writes: [], anims: [], frames: [], frameAt: [], splashGone: null, marks: [] }
  window.__lab = lab
  const attach = () => {
    if (!document.documentElement) return requestAnimationFrame(attach)
    new MutationObserver((records) => {
      for (const r of records) {
        const el = r.target
        const cls = typeof el.className === 'string' ? el.className.trim().split(/\s+/).slice(0, 2).join('.') : ''
        lab.writes.push({ t: performance.now(), el: `${el.tagName.toLowerCase()}${cls ? '.' + cls : ''}`, style: (el.getAttribute('style') || '').slice(0, 100) })
      }
    }).observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ['style'] })
    const watchSplash = () => {
      if (!document.body) return requestAnimationFrame(watchSplash)
      new MutationObserver(() => {
        if (!document.querySelector('.melano-home-intro') && lab.splashGone === null) lab.splashGone = performance.now()
      }).observe(document.body, { childList: true, subtree: true })
    }
    watchSplash()
  }
  requestAnimationFrame(attach)
  let last = performance.now()
  const tick = (t) => { lab.frames.push(+(t - last).toFixed(2)); lab.frameAt.push(Math.round(t)); last = t; requestAnimationFrame(tick) }
  requestAnimationFrame(tick)
}

async function capture({ throttle = 4, scroll = true, settleMs = 6000, viewport = { width: 390, height: 844 } }) {
  const browser = await chromium.launch()
  const context = await browser.newContext({
    viewport, deviceScaleFactor: viewport.width > 800 ? 1 : 3,
    isMobile: viewport.width <= 800, hasTouch: viewport.width <= 800,
    serviceWorkers: 'block',
    userAgent: 'Mozilla/5.0 (Linux; Android 12; Pixel 5) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Mobile Safari/537.36',
  })
  const page = await context.newPage()
  const client = await context.newCDPSession(page)
  await client.send('Performance.enable')
  await client.send('Emulation.setCPUThrottlingRate', { rate: throttle })
  await page.addInitScript(INSTRUMENT)

  const traceChunks = []
  client.on('Tracing.dataCollected', ({ value }) => { for (const e of value) traceChunks.push(e) })
  const tracingDone = new Promise((res) => client.on('Tracing.tracingComplete', res))

  await client.send('Tracing.start', {
    categories: [
      'devtools.timeline', 'devtools.timeline.invalidationTracking', 'blink.user_timing',
      'disabled-by-default-devtools.timeline', 'disabled-by-default-devtools.timeline.invalidationTracking',
      'disabled-by-default-devtools.timeline.frame', 'disabled-by-default-devtools.timeline.stack',
      'cc', 'benchmark', 'latencyInfo', 'renderer.scheduler',
    ].join(','),
    transferMode: 'ReportEvents',
    options: 'sampling-frequency=10000',
  })

  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' })
  await page.waitForTimeout(settleMs)
  let scrollMs = 0
  if (scroll) {
    const start = Date.now()
    const h = await page.evaluate(() => document.documentElement.scrollHeight)
    for (let y = 0; y <= h; y += 350) { await page.evaluate((yy) => window.scrollTo(0, yy), y); await page.waitForTimeout(70) }
    await page.waitForTimeout(300)
    for (let y = h; y >= 0; y -= 350) { await page.evaluate((yy) => window.scrollTo(0, yy), y); await page.waitForTimeout(70) }
    await page.waitForTimeout(500)
    scrollMs = Date.now() - start
  }

  await client.send('Tracing.end')
  await tracingDone
  const labData = await page.evaluate(() => ({
    writes: window.__lab.writes.map((w) => [Math.round(w.t), w.el, w.style]),
    frames: window.__lab.frames,
    frameAt: window.__lab.frameAt,
    splashGone: window.__lab.splashGone ? Math.round(window.__lab.splashGone) : null,
  }))
  await context.close()
  await browser.close()
  return { events: traceChunks, lab: labData, scrollMs }
}

function analyze(events, lab) {
  const t0 = events.length ? events[0].ts : 0
  const rel = (ts) => (ts - t0) / 1000 // ms

  const byName = new Map()
  const layoutStacks = new Map()
  const styleStacks = new Map()
  const paintByNode = new Map()
  const layoutByNode = new Map()
  const timeline = []

  for (const e of events) {
    const name = e.name
    const dur = e.dur ? e.dur / 1000 : 0
    if (!byName.has(name)) byName.set(name, { count: 0, totalMs: 0, maxMs: 0 })
    const agg = byName.get(name)
    agg.count++
    agg.totalMs += dur
    agg.maxMs = Math.max(agg.maxMs, dur)

    if (name === 'Layout' || name === 'UpdateLayoutTree') {
      const b = e.args?.beginData || {}
      const stack = (e.args?.stackTrace || []).map((f) => `${f.functionName || '?'} @ ${(f.url || '').split('/').slice(-1)[0]}:${(f.lineNumber ?? 0) + 1}`)
      const target = name === 'Layout' ? layoutStacks : styleStacks
      const key = stack.slice(0, 3).join(' <- ') || '(no stack)'
      if (!target.has(key)) target.set(key, { count: 0, totalMs: 0, hints: new Set() })
      const t = target.get(key)
      t.count++
      t.totalMs += dur
      const hint = [b.dirtyObjects ? `dirtyObjects=${b.dirtyObjects}` : '', b.totalObjects ? `totalObjects=${b.totalObjects}` : '', b.elementCount ? `elementCount=${b.elementCount}` : '', b.frame ? `frame=${b.frame}` : ''].filter(Boolean).join(' ')
      if (hint) t.hints.add(hint)
      timeline.push({ at: Math.round(rel(e.ts)), name, ms: +dur.toFixed(2), stack: key.slice(0, 150), hint })
    }

    if (name === 'Layout' && e.args?.beginData) {
      for (const n of e.args.beginData.dirtyObjects ? [e.args.beginData.dirtyObjects] : []) {
        layoutByNode.set('dirtyObjects=' + n, (layoutByNode.get('dirtyObjects=' + n) || 0) + 1)
      }
    }
    if (name === 'Paint' && e.args?.data) {
      const node = e.args.data.nodeName || 'unknown'
      if (!paintByNode.has(node)) paintByNode.set(node, { count: 0, totalMs: 0 })
      const p = paintByNode.get(node)
      p.count++
      p.totalMs += dur
    }
  }

  const pick = (...names) => {
    const keys = ['RunTask', 'FunctionCall', 'EventDispatch', 'TimerFire', 'UpdateLayoutTree', 'Layout', 'Paint', 'PaintImage', 'RasterTask', 'CompositeLayers', 'ParseHTML', 'EvaluateScript', 'IntersectionObserverController::computeIntersections', 'Animation', 'AnimationFrame', 'UpdateLayerTree', 'HitTest', 'PrePaint', 'ScrollLayer', 'HandleInputEvent', 'ScheduleStyleRecalculation', 'InvalidateLayout', 'RecalcStyle', 'CommitLoad', 'ResourceSendRequest', 'ResourceReceiveResponse', 'ResourceFinish', 'MajorGC', 'MinorGC', 'Profile', 'RunMicrotasks', 'TaskQueueManager']
    const out = {}
    for (const k of keys) if (byName.has(k)) out[k] = { count: byName.get(k).count, totalMs: +byName.get(k).totalMs.toFixed(1), maxMs: +byName.get(k).maxMs.toFixed(1) }
    return out
  }

  // frames with the worst frame time, with the trace events inside them
  const slow = []
  for (let i = 0; i < lab.frameAt.length; i++) {
    if (lab.frames[i] > 50) slow.push({ at: lab.frameAt[i], ms: lab.frames[i] })
  }

  return {
    totalEvents: events.length,
    traceWindowMs: Math.round(rel(events[events.length - 1].ts)),
    splashGoneMs: lab.splashGone,
    top: pick(),
    layoutStacks: [...layoutStacks.entries()].map(([k, v]) => ({ stack: k, count: v.count, totalMs: +v.totalMs.toFixed(1), hints: [...v.hints].slice(0, 4) })).sort((a, b) => b.totalMs - a.totalMs).slice(0, 15),
    styleStacks: [...styleStacks.entries()].map(([k, v]) => ({ stack: k, count: v.count, totalMs: +v.totalMs.toFixed(1), hints: [...v.hints].slice(0, 4) })).sort((a, b) => b.totalMs - a.totalMs).slice(0, 15),
    paintByNode: [...paintByNode.entries()].map(([k, v]) => ({ node: k, count: v.count, totalMs: +v.totalMs.toFixed(1) })).sort((a, b) => b.totalMs - a.totalMs).slice(0, 15),
    layoutTimeline: timeline.filter((t) => t.name === 'Layout' && t.ms > 1).sort((a, b) => b.ms - a.ms).slice(0, 20),
    styleTimeline: timeline.filter((t) => t.name === 'UpdateLayoutTree' && t.ms > 1).sort((a, b) => b.ms - a.ms).slice(0, 20),
    slowFrames: slow.slice(0, 40),
    writeSummary: summarizeWrites(lab.writes),
  }
}

function summarizeWrites(writes) {
  const perEl = new Map()
  for (const [t, el, style] of writes) {
    if (!perEl.has(el)) perEl.set(el, { count: 0, first: t, last: t, samples: [] })
    const e = perEl.get(el)
    e.count++
    e.last = t
    if (e.samples.length < 6) e.samples.push([t, style])
  }
  const buckets = new Map()
  for (const [t, el] of writes) {
    const b = Math.floor(t / 100)
    if (!buckets.has(b)) buckets.set(b, new Set())
    buckets.get(b).add(el)
  }
  return {
    total: writes.length,
    perElement: [...perEl.entries()].map(([el, v]) => ({ el, ...v })).sort((a, b) => b.count - a.count).slice(0, 25),
    elementBuckets: [...buckets.entries()].map(([b, s]) => [b * 100, s.size]).filter(([, n]) => n >= 2).sort((a, b) => b[1] - a[1]).slice(0, 25),
    distinctElements: perEl.size,
  }
}

const requested = process.argv.slice(3)
const configs = requested.length ? requested.map(Number).filter((n) => !Number.isNaN(n)) : [4]
const results = {}
for (const throttle of configs) {
  const { events, lab, scrollMs } = await capture({ throttle })
  const a = analyze(events, lab)
  results[`${LABEL}-cpu${throttle}x`] = { throttle, scrollMs, ...a }
  console.log('\n================ ' + LABEL + ' cpu=' + throttle + 'x ================')
  console.log('traceWindow', a.traceWindowMs, 'ms | splashGone', a.splashGoneMs, 'ms | events', a.totalEvents)
  console.log('\n-- trace event totals (ms) --')
  for (const [k, v] of Object.entries(a.top).sort((x, y) => y[1].totalMs - x[1].totalMs)) {
    console.log(`  ${k.padEnd(45)} count=${String(v.count).padStart(6)} total=${String(v.totalMs).padStart(9)}ms max=${v.maxMs}ms`)
  }
  console.log('\n-- Layout invalidation stacks --')
  for (const l of a.layoutStacks) console.log(`  ${String(l.totalMs).padStart(8)}ms  x${String(l.count).padStart(4)}  ${l.stack}\n            hints: ${l.hints.join(' | ')}`)
  console.log('\n-- RecalcStyle invalidation stacks --')
  for (const l of a.styleStacks) console.log(`  ${String(l.totalMs).padStart(8)}ms  x${String(l.count).padStart(4)}  ${l.stack}\n            hints: ${l.hints.join(' | ')}`)
  console.log('\n-- Paint by node --')
  for (const p of a.paintByNode) console.log(`  ${String(p.totalMs).padStart(8)}ms  x${String(p.count).padStart(5)}  ${p.node}`)
  console.log('\n-- slowest Layout events --')
  for (const l of a.layoutTimeline) console.log(`  at ${String(l.at).padStart(6)}ms  ${l.ms}ms  ${l.hint}  ${l.stack}`)
  console.log('\n-- style writes per element (top) --')
  for (const w of a.writeSummary.perElement) console.log(`  ${String(w.count).padStart(5)} writes  ${String(w.first).padStart(6)}->${String(w.last).padStart(6)}ms  ${w.el}   e.g. ${JSON.stringify(w.samples.slice(0, 3))}`)
  console.log('\n-- max distinct elements written per 100ms bucket --')
  console.log('  ' + JSON.stringify(a.writeSummary.elementBuckets.slice(0, 12)))
  console.log('\n-- worst frames (ms) --')
  console.log('  ' + JSON.stringify(a.slowFrames.slice(0, 20)))
  fs.writeFileSync(path.join(OUT, `trace-${LABEL}-cpu${throttle}x.json`), JSON.stringify({ ...a, rawEventCount: events.length }))
}

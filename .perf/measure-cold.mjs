import { chromium } from 'playwright'
import fs from 'node:fs'
import path from 'node:path'

const BASE = process.env.LAB_URL || 'http://127.0.0.1:4180'
const OUT = path.resolve('.perf')
fs.mkdirSync(OUT, { recursive: true })

const PROFILE = {
  viewport: { width: 412, height: 823 },
  deviceScaleFactor: 2.625,
  cpu: 4,
  net: { latency: 150, downloadThroughput: Math.round((1.6 * 1024 * 1024) / 8), uploadThroughput: Math.round((750 * 1024) / 8) },
}

const INSTRUMENT = () => {
  const m = (window.__m = { lcp: [], cls: [], shifts: [], longtasks: [], loaf: [], events: [], paints: {}, frames: [], nav: null })
  try {
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) m.lcp.push({
        startTime: +e.startTime.toFixed(1), renderTime: +e.renderTime.toFixed(1), loadTime: +e.loadTime.toFixed(1), size: e.size,
        url: e.url || null, id: e.id || null,
        element: e.element ? `${e.element.tagName}.${typeof e.element.className === 'string' ? e.element.className.split(/\s+/).slice(0, 2).join('.') : ''} :: ${(e.element.textContent || '').trim().slice(0, 40)}` : null,
      })
    }).observe({ type: 'largest-contentful-paint', buffered: true })
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) {
        if (!e.hadRecentInput) m.cls.push(e.value)
        m.shifts.push({ t: +e.startTime.toFixed(1), value: +e.value.toFixed(4), hadRecentInput: e.hadRecentInput, sources: (e.sources || []).map((s) => ({ node: s.node ? `${s.node.tagName}.${s.node.className || ''} :: ${(s.node.textContent || '').trim().slice(0, 30)}` : null, prev: s.previousRect, curr: s.currentRect })) })
      }
    }).observe({ type: 'layout-shift', buffered: true })
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) m.longtasks.push({ start: +e.startTime.toFixed(1), dur: +e.duration.toFixed(1), name: e.name, attribution: (e.attribution || []).map((a) => ({ name: a.name, container: a.containerType, url: a.containerSrc, start: +a.startTime.toFixed(1), dur: +a.duration.toFixed(1) })) })
    }).observe({ type: 'longtask', buffered: true })
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) m.loaf.push({ start: +e.startTime.toFixed(1), dur: +e.duration.toFixed(1), blocking: +e.blockingDuration.toFixed(1), renderStart: +e.renderStart.toFixed(1), styleAndLayout: +e.styleAndLayoutStart.toFixed(1), scripts: (e.scripts || []).map((s) => ({ url: s.sourceURL, func: s.sourceFunctionName, dur: +s.duration.toFixed(1), invoker: s.invoker, invokerType: s.invokerType, forcedStyle: +s.forcedStyleAndLayoutDuration.toFixed(1), charPos: s.sourceCharPosition })) })
    }).observe({ type: 'long-animation-frame', buffered: true })
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) m.events.push({ name: e.name, start: +e.startTime.toFixed(1), dur: +e.duration.toFixed(1), processingStart: +e.processingStart.toFixed(1), processingEnd: +e.processingEnd.toFixed(1), interactionId: e.interactionId || 0, target: e.target ? `${e.target.tagName}.${typeof e.target.className === 'string' ? e.target.className.split(/\s+/).slice(0, 2).join('.') : ''}` : null })
    }).observe({ type: 'event', buffered: true, durationThreshold: 16 })
    new PerformanceObserver((list) => { for (const e of list.getEntries()) m.paints[e.name] = +e.startTime.toFixed(1) }).observe({ type: 'paint', buffered: true })
    const nav = performance.getEntriesByType('navigation')[0]
    if (nav) m.nav = nav.toJSON()
    let last = performance.now()
    const tick = (t) => { m.frames.push([Math.round(t), +(t - last).toFixed(2)]); last = t; requestAnimationFrame(tick) }
    requestAnimationFrame(tick)
  } catch (e) { m.error = String(e) }
}

function summarizeFrames(frames, from = 0, to = Infinity) {
  const dt = frames.filter(([t]) => t >= from && t <= to).map(([, d]) => d)
  if (!dt.length) return { n: 0 }
  const s = [...dt].sort((a, b) => a - b)
  const q = (p) => s[Math.min(s.length - 1, Math.floor(s.length * p))]
  return { n: dt.length, p50: q(0.5), p95: q(0.95), worst: Math.max(...dt), over33: dt.filter((x) => x > 33).length, over50: dt.filter((x) => x > 50).length, over100: dt.filter((x) => x > 100).length, over500: dt.filter((x) => x > 500).length }
}

async function main() {
  const browser = await chromium.launch()
  const context = await browser.newContext({
    viewport: PROFILE.viewport, deviceScaleFactor: PROFILE.deviceScaleFactor, isMobile: true, hasTouch: true,
    locale: 'ar-EG', timezoneId: 'Africa/Cairo', serviceWorkers: 'block',
    userAgent: 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36',
  })
  const page = await context.newPage()
  const client = await context.newCDPSession(page)
  await client.send('Network.enable')
  await client.send('Network.setCacheDisabled', { cacheDisabled: true })
  await client.send('Network.emulateNetworkConditions', { offline: false, latency: PROFILE.net.latency, downloadThroughput: PROFILE.net.downloadThroughput, uploadThroughput: PROFILE.net.uploadThroughput, connectionType: 'cellular4g' })
  await client.send('Emulation.setCPUThrottlingRate', { rate: PROFILE.cpu })
  await client.send('Performance.enable')
  await client.send('DOM.enable')
  await client.send('CSS.enable')
  await client.send('Profiler.enable')
  await client.send('Debugger.enable')

  const scripts = new Map()
  client.on('Debugger.scriptParsed', (e) => { if (e.url) scripts.set(e.scriptId, { url: e.url, length: e.length }) })
  const cssMeta = new Map()
  client.on('CSS.styleSheetAdded', (e) => { const h = e.header; cssMeta.set(h.styleSheetId, { url: h.sourceURL || `inline:${h.startLine}:${h.endLine}`, length: h.length, isInline: h.isInline, origin: h.origin }) })

  const requests = new Map()
  const order = []
  const eventsLog = []
  client.on('Network.requestWillBeSent', (e) => {
    const r = { id: e.requestId, url: e.request.url, method: e.request.method, type: e.type, initiator: e.initiator?.type, initiatorUrl: e.initiator?.stack?.callFrames?.[0]?.url, initiatorFn: e.initiator?.stack?.callFrames?.[0]?.functionName, t: e.timestamp, priority: e.request.initialPriority, host: (() => { try { return new URL(e.request.url).hostname } catch { return '' } })() }
    requests.set(e.requestId, r); order.push(e.requestId); eventsLog.push({ kind: 'req', id: e.requestId, url: r.url, t: e.timestamp, type: r.type })
  })
  client.on('Network.responseReceived', (e) => {
    const r = requests.get(e.requestId); if (!r) return
    r.status = e.response.status; r.mime = e.response.mimeType; r.protocol = e.response.protocol; r.fromDisk = e.response.fromDiskCache; r.fromSW = e.response.fromServiceWorker
    r.headers = Object.fromEntries(Object.entries(e.response.headers).map(([k, v]) => [k.toLowerCase(), v]))
    r.responseTime = e.response.responseTime; r.timing = e.response.timing; r.remoteIP = e.response.remoteIPAddress
  })
  client.on('Network.loadingFinished', (e) => { const r = requests.get(e.requestId); if (!r) return; r.end = e.timestamp; r.encodedBytes = e.encodedDataLength })
  client.on('Network.loadingFailed', (e) => { const r = requests.get(e.requestId); if (!r) return; r.failed = e.errorText; r.canceled = e.canceled })
  client.on('Network.requestServedFromCache', (e) => { const r = requests.get(e.requestId); if (r) r.fromCache = true })

  await page.addInitScript(INSTRUMENT)
  await client.send('CSS.startRuleUsageTracking')
  await client.send('Profiler.startPreciseCoverage', { callCount: false, detailed: true })
  const consoleErrors = []
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') consoleErrors.push({ type: m.type(), text: m.text().slice(0, 300) }) })
  page.on('pageerror', (e) => consoleErrors.push({ type: 'pageerror', text: String(e).slice(0, 300) }))

  const t0 = Date.now()
  const resp = await page.goto(BASE + '/', { waitUntil: 'commit' })
  console.log('goto commit', Date.now() - t0, 'ms status', resp.status())
  await page.waitForTimeout(12000)

  const state = await page.evaluate(() => {
    const all = [...document.querySelectorAll('*')]
    let depth = 0
    for (const el of all) { let n = 0, p = el; while (p.parentElement) { n++; p = p.parentElement } if (n > depth) depth = n }
    return {
      title: document.title,
      nodes: all.length, depth,
      imgs: document.querySelectorAll('img').length,
      loadedImgs: [...document.querySelectorAll('img')].filter((i) => i.complete && i.naturalWidth > 0).length,
      products: document.querySelectorAll('.product-card').length,
      splashPresent: !!document.querySelector('.melano-home-intro'),
      scrollHeight: document.documentElement.scrollHeight,
      viewport: [innerWidth, innerHeight],
      heroLcpEl: window.__m.lcp.length ? window.__m.lcp[window.__m.lcp.length - 1].element : null,
      activeAnims: document.getAnimations().filter((a) => a.playState === 'running').map((a) => ({ name: a.animationName || a.id || 'waapi', target: a.effect?.target ? `${a.effect.target.tagName}.${typeof a.effect.target.className === 'string' ? a.effect.target.className : ''}` : null })),
    }
  })

  const metrics = async () => { const { metrics: mm } = await client.send('Performance.getMetrics'); return Object.fromEntries(mm.map((x) => [x.name, x.value])) }
  const m1 = await metrics()

  // coverage
  const { ruleUsage } = await client.send('CSS.stopRuleUsageTracking')
  const bySheet = new Map()
  for (const u of ruleUsage) {
    if (!bySheet.has(u.styleSheetId)) bySheet.set(u.styleSheetId, { usedBytes: 0, ruleBytes: 0, rules: 0, usedRules: 0 })
    const s = bySheet.get(u.styleSheetId); const len = u.endOffset - u.startOffset
    s.ruleBytes += len; s.rules++; if (u.used) { s.usedBytes += len; s.usedRules++ }
  }
  const cssCoverage = [...bySheet.entries()].map(([id, s]) => { const meta = cssMeta.get(id) || {}; return { id, url: meta.url || 'unknown', length: meta.length ?? s.ruleBytes, ...s, unusedBytes: Math.max(0, (meta.length ?? s.ruleBytes) - s.usedBytes) } }).sort((a, b) => b.unusedBytes - a.unusedBytes)

  const { result: jsCov } = await client.send('Profiler.takePreciseCoverage')
  await client.send('Profiler.stopPreciseCoverage')
  const jsCoverage = []
  for (const s of jsCov) {
    const info = scripts.get(s.scriptId)
    const url = info?.url || s.url
    if (!url || !url.startsWith(BASE)) continue
    const ranges = s.functions.flatMap((f) => f.ranges)
    const sorted = ranges.map((r) => [r.startOffset, r.endOffset, r.count]).sort((a, b) => a[0] - b[0])
    let used = 0, cursor = -1
    for (const [a, b, c] of sorted) {
      if (c <= 0) continue
      const start = Math.max(a, cursor); if (b > start) { used += b - start; cursor = b }
    }
    const total = info?.length || Math.max(0, ...ranges.map((r) => r.endOffset))
    jsCoverage.push({ url: url.replace(BASE, ''), total, used, unused: Math.max(0, total - used), pct: total ? +((used / total) * 100).toFixed(1) : null })
  }
  jsCoverage.sort((a, b) => b.unused - a.unused)

  // interactions: tap mobile menu toggle open/close
  const beforeEvents = await page.evaluate(() => window.__m.events.length)
  const toggle = page.locator('.home-nav__toggle')
  let interactionResult = {}
  try {
    const box = await toggle.boundingBox()
    await toggle.tap()
    await page.waitForTimeout(700)
    await page.locator('.home-nav__toggle').tap()
    await page.waitForTimeout(500)
    const ev = await page.evaluate((n) => window.__m.events.slice(n), beforeEvents)
    interactionResult = { menuToggleEvents: ev, box }
  } catch (e) { interactionResult = { error: String(e) } }

  // scroll measurement using touch scroll gesture
  const scrollHeight = await page.evaluate(() => document.documentElement.scrollHeight)
  const scrollStart = await page.evaluate(() => Math.round(performance.now()))
  try {
    await page.evaluate(() => window.scrollTo(0, 0))
    await page.waitForTimeout(300)
    await client.send('Input.synthesizeScrollGesture', { x: 206, y: 500, yDistance: -(scrollHeight - 823), speed: 1400, gestureSourceType: 'touch' })
    await page.waitForTimeout(800)
  } catch (e) { interactionResult.scrollError = String(e) }
  const scrollEnd = await page.evaluate(() => Math.round(performance.now()))
  const scrollY = await page.evaluate(() => Math.round(window.scrollY))

  // idle window at bottom? go back to top and measure idle
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.waitForTimeout(1500)
  const idleStart = await page.evaluate(() => Math.round(performance.now()))
  const reqBefore = order.length
  const mIdle0 = await metrics()
  const longBefore = await page.evaluate(() => window.__m.longtasks.length)
  await page.waitForTimeout(5000)
  const mIdle1 = await metrics()
  const idle = await page.evaluate(() => ({
    activeAnims: document.getAnimations().filter((a) => a.playState === 'running').map((a) => ({ name: a.animationName || a.id || 'waapi', target: a.effect?.target ? `${a.effect.target.tagName}.${typeof a.effect.target.className === 'string' ? a.effect.target.className.split(/\s+/).slice(0, 2).join('.') : ''}` : null })),
    longtasks: window.__m.longtasks.slice()
  }))
  const idleRequests = eventsLog.filter((e) => e.kind === 'req' && requests.get(e.id)?.t > 0).map((e) => ({ ...e, rec: requests.get(e.id) })).filter((e) => {
    // select requests started after idleStart relative to navigation? use performance relative ts is hard; skip and use CDP timestamps captured separately
    return false
  })

  const lab = await page.evaluate(() => ({ ...window.__m, frames: window.__m.frames }))
  const reqList = order.map((id) => requests.get(id)).filter(Boolean)
  const totalEncoded = reqList.reduce((s, r) => s + (r.encodedBytes || 0), 0)

  const result = {
    profile: PROFILE,
    base: BASE,
    url: page.url(),
    state,
    navigation: lab.nav,
    paints: lab.paints,
    lcp: lab.lcp,
    cls: { total: lab.cls.reduce((a, b) => a + b, 0), entries: lab.shifts },
    longtasks: lab.longtasks,
    loaf: lab.loaf,
    interactions: interactionResult,
    scroll: { start: scrollStart, end: scrollEnd, scrollY, frames: summarizeFrames(lab.frames, scrollStart, scrollEnd) },
    idle: { start: idleStart, activeAnims: idle.activeAnims, longtasksDuring: idle.longtasks.slice(longBefore), taskMsDelta: +((mIdle1.TaskDuration - mIdle0.TaskDuration) * 1000).toFixed(1), scriptMsDelta: +((mIdle1.ScriptDuration - mIdle0.ScriptDuration) * 1000).toFixed(1), layoutMsDelta: +((mIdle1.LayoutDuration - mIdle0.LayoutDuration) * 1000).toFixed(1), requestsStarted: eventsLog.filter((e) => e.kind === 'req' && requests.get(e.id)?.t).length },
    frames: summarizeFrames(lab.frames),
    main: { taskMs: +(m1.TaskDuration * 1000).toFixed(1), scriptMs: +(m1.ScriptDuration * 1000).toFixed(1), styleMs: +(m1.RecalcStyleDuration * 1000).toFixed(1), layoutMs: +(m1.LayoutDuration * 1000).toFixed(1), recalcStyleCount: m1.RecalcStyleCount, layoutCount: m1.LayoutCount, nodes: m1.Nodes },
    cssCoverage,
    jsCoverage,
    consoleErrors,
    requests: reqList.sort((a, b) => a.t - b.t),
    networkSummary: {
      count: reqList.length, totalEncoded,
      byType: Object.fromEntries(Object.entries(reqList.reduce((acc, r) => { const k = r.type || 'Other'; acc[k] = acc[k] || { count: 0, bytes: 0 }; acc[k].count++; acc[k].bytes += r.encodedBytes || 0; return acc }, {})).map(([k, v]) => [k, v])),
      byHost: Object.entries(reqList.reduce((acc, r) => { const k = r.host || 'unknown'; acc[k] = acc[k] || { count: 0, bytes: 0 }; acc[k].count++; acc[k].bytes += r.encodedBytes || 0; return acc }, {})).map(([k, v]) => ({ host: k, ...v })).sort((a, b) => b.bytes - a.bytes),
    },
    _eventsLog: eventsLog,
  }

  fs.writeFileSync(path.join(OUT, 'cold.json'), JSON.stringify(result, null, 2))
  console.log(JSON.stringify({
    nav: { ttfb: lab.nav?.responseStart, dcl: lab.nav?.domContentLoadedEventEnd, load: lab.nav?.loadEventEnd, transferSize: lab.nav?.transferSize },
    paints: lab.paints,
    lcp: lab.lcp.slice(-3),
    cls: result.cls.total,
    longtasks: lab.longtasks.length,
    worstLongtasks: [...lab.longtasks].sort((a, b) => b.dur - a.dur).slice(0, 8),
    loaf: lab.loaf.length,
    worstLoaf: [...lab.loaf].sort((a, b) => b.dur - a.dur).slice(0, 5),
    interactions: interactionResult,
    scroll: result.scroll,
    idle: { activeAnims: idle.activeAnims, longtasks: idle.longtasks.slice(longBefore).length, taskMsDelta: result.idle.taskMsDelta, scriptMsDelta: result.idle.scriptMsDelta },
    frames: result.frames,
    main: result.main,
    cssCoverage: cssCoverage.slice(0, 6),
    jsCoverage: jsCoverage.slice(0, 10),
    networkSummary: result.networkSummary,
    state,
    consoleErrors,
  }, null, 2))

  await context.close()
  await browser.close()
}
main().catch((e) => { console.error(e); process.exit(1) })

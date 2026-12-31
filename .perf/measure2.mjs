import { chromium } from 'playwright'
import fs from 'node:fs'
import path from 'node:path'

const BASE = process.env.LAB_URL || 'http://127.0.0.1:4181'
const OUT = path.resolve('.perf')
const PROFILE = {
  viewport: { width: 412, height: 823 },
  deviceScaleFactor: 2.625,
  cpu: 4,
  net: { latency: 150, downloadThroughput: Math.round((1.6 * 1024 * 1024) / 8), uploadThroughput: Math.round((750 * 1024) / 8) },
}

const INSTRUMENT = () => {
  const m = (window.__m = { lcp: [], cls: [], shifts: [], longtasks: [], loaf: [], events: [], paints: {}, frames: [], marks: [], nav: null })
  if (!window.__marksInstalled) {
    window.__marksInstalled = true
    const mark = (name, extra) => window.__m.marks.push({ name, t: +performance.now().toFixed(1), ...extra })
    mark('script-init')
    try {
      const check = () => {
        const splash = document.getElementById('melano-splash')
        if (!splash && document.body && !window.__m._splashGone) { window.__m._splashGone = true; mark('splash-removed') }
        if (splash && splash.classList.contains('is-active') && !window.__m._splashActive) { window.__m._splashActive = true; mark('splash-active') }
        const pc = document.querySelectorAll('.product-card').length
        if (pc > 0 && !window.__m._pc) { window.__m._pc = pc; mark('product-cards', { count: pc }) }
        const cat = document.querySelectorAll('.home-category-card').length
        if (cat > 0 && !window.__m._cat) { window.__m._cat = cat; mark('category-cards', { count: cat }) }
        const hero = document.querySelector('.home-hero img')
        if (hero && hero.complete && hero.naturalWidth > 0 && !window.__m._heroComplete) { window.__m._heroComplete = true; mark('hero-img-complete', { src: hero.currentSrc }) }
        const wa = document.querySelector('.floating-whatsapp-button')
        if (wa && !window.__m._wa) { window.__m._wa = true; mark('whatsapp-button') }
        const section = document.querySelector('.home-section:not([aria-hidden="true"])')
        if (section && !window.__m._sectionMounted) { window.__m._sectionMounted = true; mark('section-mounted') }
      }
      new MutationObserver(check).observe(document, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style'] })
      setInterval(check, 50)
      window.addEventListener('load', () => mark('window-load'))
    } catch (e) { window.__m.errMarks = String(e) }
  }
  try {
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) m.lcp.push({
        startTime: +e.startTime.toFixed(1), renderTime: +e.renderTime.toFixed(1), loadTime: +e.loadTime.toFixed(1), size: e.size,
        url: e.url || null, id: e.id || null, tag: e.element?.tagName || null, cls: typeof e.element?.className === 'string' ? e.element.className.slice(0, 60) : null,
        src: e.element?.currentSrc || null,
      })
    }).observe({ type: 'largest-contentful-paint', buffered: true })
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) {
        if (!e.hadRecentInput) m.cls.push(e.value)
        m.shifts.push({ t: +e.startTime.toFixed(1), value: +e.value.toFixed(4), hadRecentInput: e.hadRecentInput, sources: (e.sources || []).map((s) => ({ node: s.node ? `${s.node.tagName}.${s.node.className || ''}` : null })) })
      }
    }).observe({ type: 'layout-shift', buffered: true })
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) m.longtasks.push({ start: +e.startTime.toFixed(1), dur: +e.duration.toFixed(1), name: e.name })
    }).observe({ type: 'longtask', buffered: true })
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) m.loaf.push({
        start: +e.startTime.toFixed(1), dur: +e.duration.toFixed(1), blocking: +e.blockingDuration.toFixed(1),
        renderStart: +e.renderStart.toFixed(1), styleAndLayout: +e.styleAndLayoutStart.toFixed(1),
        scripts: (e.scripts || []).map((s) => ({ url: (s.sourceURL || '').split('/').pop(), fn: s.sourceFunctionName, dur: +s.duration.toFixed(1), inv: s.invoker, invType: s.invokerType, forcedStyle: +s.forcedStyleAndLayoutDuration.toFixed(1) })),
      })
    }).observe({ type: 'long-animation-frame', buffered: true })
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) m.events.push({
        name: e.name, start: +e.startTime.toFixed(1), dur: +e.duration.toFixed(1), processingStart: +e.processingStart.toFixed(1),
        processingEnd: +e.processingEnd.toFixed(1), interactionId: e.interactionId || 0,
        target: e.target ? `${e.target.tagName}.${typeof e.target.className === 'string' ? e.target.className.split(/\s+/).slice(0, 2).join('.') : ''}` : null,
      })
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

async function newInstrumentedPage(context) {
  const page = await context.newPage()
  const client = await context.newCDPSession(page)
  await client.send('Network.enable')
  await client.send('Network.setCacheDisabled', { cacheDisabled: context._cacheDisabled ?? true })
  await client.send('Network.emulateNetworkConditions', { offline: false, latency: PROFILE.net.latency, downloadThroughput: PROFILE.net.downloadThroughput, uploadThroughput: PROFILE.net.uploadThroughput, connectionType: 'cellular4g' })
  await client.send('Emulation.setCPUThrottlingRate', { rate: PROFILE.cpu })
  await client.send('Performance.enable')
  await client.send('DOM.enable')
  await client.send('CSS.enable')
  const requests = new Map()
  const order = []
  client.on('Network.requestWillBeSent', (e) => {
    const r = {
      id: e.requestId, url: e.request.url, method: e.request.method, type: e.type || e.request.headers?.['content-type'] || '', t: e.timestamp,
      initiator: e.initiator?.type, initiatorUrl: e.initiator?.stack?.callFrames?.[0]?.url?.split('/').pop(),
      priority: e.request.initialPriority, host: (() => { try { return new URL(e.request.url).hostname } catch { return '' } })(),
    }
    requests.set(e.requestId, r); order.push(e.requestId)
  })
  client.on('Network.responseReceived', (e) => {
    const r = requests.get(e.requestId); if (!r) return
    r.status = e.response.status; r.mime = e.response.mimeType; r.protocol = e.response.protocol; r.fromDisk = e.response.fromDiskCache; r.fromSW = e.response.fromServiceWorker
    r.cacheControl = e.response.headers?.['cache-control'] || e.response.headers?.['Cache-Control'] || null
    r.headers = e.response.headers; r.timing = e.response.timing; r.remoteIP = e.response.remoteIPAddress
  })
  client.on('Network.loadingFinished', (e) => { const r = requests.get(e.requestId); if (r) { r.end = e.timestamp; r.encodedBytes = e.encodedDataLength } })
  client.on('Network.loadingFailed', (e) => { const r = requests.get(e.requestId); if (r) { r.failed = e.errorText; r.canceled = e.canceled } })
  client.on('Network.requestServedFromCache', (e) => { const r = requests.get(e.requestId); if (r) r.fromCache = true })
  await page.addInitScript(INSTRUMENT)
  const errors = []
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 200)) })
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 200)))
  const metrics = async () => { const { metrics: mm } = await client.send('Performance.getMetrics'); return Object.fromEntries(mm.map((x) => [x.name, x.value])) }
  const collectNetwork = () => order.map((id) => requests.get(id)).filter(Boolean).sort((a, b) => a.t - b.t)
  return { page, client, metrics, collectNetwork, errors }
}

async function runCold(browser) {
  const context = await browser.newContext({
    viewport: PROFILE.viewport, deviceScaleFactor: PROFILE.deviceScaleFactor, isMobile: true, hasTouch: true,
    locale: 'ar-EG', timezoneId: 'Africa/Cairo', serviceWorkers: 'block',
    userAgent: 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36',
  })
  context._cacheDisabled = true
  const { page, client, metrics, collectNetwork, errors } = await newInstrumentedPage(context)
  await page.coverage.startJSCoverage({ resetOnNavigation: false })
  await page.coverage.startCSSCoverage({ resetOnNavigation: false })
  const t0 = Date.now()
  await page.goto(BASE + '/', { waitUntil: 'commit' })
  console.log('cold commit', Date.now() - t0, 'ms')
  await page.waitForTimeout(25000)
  const m1 = await metrics()
  const state = await page.evaluate(() => {
    const all = [...document.querySelectorAll('*')]
    let depth = 0
    for (const el of all) { let n = 0, p = el; while (p.parentElement) { n++; p = p.parentElement } if (n > depth) depth = n }
    return {
      nodes: all.length, depth, imgs: document.querySelectorAll('img').length,
      loadedImgs: [...document.querySelectorAll('img')].filter((i) => i.complete && i.naturalWidth > 0).length,
      productCards: document.querySelectorAll('.product-card').length,
      categoryCards: document.querySelectorAll('.home-category-card').length,
      scrollHeight: document.documentElement.scrollHeight, viewport: [innerWidth, innerHeight],
      activeAnims: document.getAnimations().filter((a) => a.playState === 'running').map((a) => ({ name: a.animationName || a.id, target: a.effect?.target ? `${a.effect.target.tagName}.${String(a.effect.target.className || '').split(/\s+/).slice(0, 2).join('.')}` : null })),
      splashPresent: !!document.getElementById('melano-splash'),
    }
  })
  const jsCoverage = (await page.coverage.stopJSCoverage()).map((c) => {
    const total = (c.source || '').length
    const all = []
    for (const fn of c.functions || []) {
      for (const r of fn.ranges || []) if (r.count > 0) all.push([r.startOffset, r.endOffset])
    }
    all.sort((a, b) => a[0] - b[0])
    let used = 0, cur = 0
    for (const [a, b] of all) { const s = Math.max(a, cur); if (b > s) { used += b - s; cur = b } }
    return { url: c.url.replace(BASE, ''), total, used, pct: total ? +((used / total) * 100).toFixed(1) : null }
  }).sort((a, b) => b.total - a.total)
  const cssCoverage = (await page.coverage.stopCSSCoverage()).map((c) => {
    const text = c.text || ''
    const used = (c.ranges || []).reduce((s, r) => s + r.end - r.start, 0)
    return { url: c.url.replace(BASE, ''), total: text.length, used, pct: text.length ? +((used / text.length) * 100).toFixed(1) : null }
  }).sort((a, b) => b.total - a.total)

  // interaction after settle (menu toggle open/close)
  const evBefore = await page.evaluate(() => window.__m.events.length)
  const intStart = await page.evaluate(() => Math.round(performance.now()))
  let interaction = {}
  try {
    await page.locator('.home-nav__toggle').tap()
    await page.waitForTimeout(500)
    await page.locator('.home-nav__toggle').tap()
    await page.waitForTimeout(500)
    const ev = await page.evaluate((n) => window.__m.events.slice(n), evBefore)
    const byInteraction = {}
    for (const e of ev) { if (e.interactionId) { const k = e.interactionId; byInteraction[k] = byInteraction[k] || []; byInteraction[k].push(e) } }
    interaction = { events: Object.values(byInteraction).map((list) => ({ interactionId: list[0].interactionId, maxDur: Math.max(...list.map((e) => e.dur)), start: Math.min(...list.map((e) => e.start)), target: list.find((e) => e.name === 'pointerdown')?.target || list[0].target, names: [...new Set(list.map((e) => e.name))] })), rawCount: ev.length, windowStart: intStart }
  } catch (e) { interaction = { error: String(e) } }

  // scroll test with mouse wheel (real scrolling) from top to bottom
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.waitForTimeout(800)
  const scrollStart = await page.evaluate(() => Math.round(performance.now()))
  const maxY = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)
  await page.mouse.move(206, 400)
  let y = 0
  for (let i = 0; i < 40 && y < maxY; i++) {
    await page.mouse.wheel(0, 400)
    await page.waitForTimeout(90)
    y = await page.evaluate(() => Math.round(window.scrollY))
  }
  const scrollEnd = await page.evaluate(() => Math.round(performance.now()))
  const scrollYAfter = await page.evaluate(() => Math.round(window.scrollY))
  await page.waitForTimeout(700)

  // idle at top with animations running, then paused
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.waitForTimeout(1200)
  const idleRun = { start: await page.evaluate(() => Math.round(performance.now())) }
  const mi0 = await metrics()
  await page.waitForTimeout(5000)
  const mi1 = await metrics()
  idleRun.taskMs = +((mi1.TaskDuration - mi0.TaskDuration) * 1000).toFixed(1)
  idleRun.scriptMs = +((mi1.ScriptDuration - mi0.ScriptDuration) * 1000).toFixed(1)
  idleRun.styleMs = +((mi1.RecalcStyleDuration - mi0.RecalcStyleDuration) * 1000).toFixed(1)
  idleRun.layoutMs = +((mi1.LayoutDuration - mi0.LayoutDuration) * 1000).toFixed(1)
  idleRun.activeAnims = await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').map((a) => a.animationName || a.id))

  await page.evaluate(() => document.getAnimations().forEach((a) => a.pause()))
  await page.waitForTimeout(500)
  const mp0 = await metrics()
  await page.waitForTimeout(4000)
  const mp1 = await metrics()
  const idlePaused = {
    taskMs: +((mp1.TaskDuration - mp0.TaskDuration) * 1000).toFixed(1),
    scriptMs: +((mp1.ScriptDuration - mp0.ScriptDuration) * 1000).toFixed(1),
    styleMs: +((mp1.RecalcStyleDuration - mp0.RecalcStyleDuration) * 1000).toFixed(1),
    layoutMs: +((mp1.LayoutDuration - mp0.LayoutDuration) * 1000).toFixed(1),
    activeAnims: await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length),
  }

  const lab = await page.evaluate(() => ({ ...window.__m }))
  const reqList = collectNetwork()
  const totalEncoded = reqList.reduce((s, r) => s + (r.encodedBytes || 0), 0)
  const byType = {}
  const byHost = {}
  for (const r of reqList) {
    const k = r.type || 'Other'; byType[k] = byType[k] || { count: 0, bytes: 0 }; byType[k].count++; byType[k].bytes += r.encodedBytes || 0
    const h = r.host || 'unknown'; byHost[h] = byHost[h] || { count: 0, bytes: 0 }; byHost[h].count++; byHost[h].bytes += r.encodedBytes || 0
  }
  const result = {
    profile: PROFILE, base: BASE, state, paints: lab.paints, lcp: lab.lcp, marks: lab.marks,
    cls: { total: lab.cls.reduce((a, b) => a + b, 0), shifts: lab.shifts },
    longtasks: lab.longtasks, loaf: lab.loaf, tbt: lab.longtasks.reduce((s, t) => s + Math.max(0, t.dur - 50), 0),
    tbt5s: lab.longtasks.filter((t) => t.start < 5000).reduce((s, t) => s + Math.max(0, t.dur - 50), 0),
    frames: summarizeFrames(lab.frames), framesLoad5s: summarizeFrames(lab.frames, 0, 5000),
    framesScroll: summarizeFrames(lab.frames, scrollStart, scrollEnd), scroll: { start: scrollStart, end: scrollEnd, y: scrollYAfter, maxY },
    interaction, idleRun, idlePaused,
    main: { taskMs: +(m1.TaskDuration * 1000).toFixed(1), scriptMs: +(m1.ScriptDuration * 1000).toFixed(1), styleMs: +(m1.RecalcStyleDuration * 1000).toFixed(1), layoutMs: +(m1.LayoutDuration * 1000).toFixed(1), styleCount: m1.RecalcStyleCount, layoutCount: m1.LayoutCount, nodes: m1.Nodes },
    jsCoverage, cssCoverage,
    network: { count: reqList.length, totalEncoded, byType, byHost: Object.entries(byHost).map(([host, v]) => ({ host, ...v })).sort((a, b) => b.bytes - a.bytes) },
    requests: reqList, errors,
  }
  fs.writeFileSync(path.join(OUT, 'cold2.json'), JSON.stringify(result, null, 2))
  console.log('COLD', JSON.stringify({ paints: result.paints, lcp: result.lcp, marks: result.marks, cls: result.cls.total, tbt5s: result.tbt5s, tbt: result.tbt, longtasks: result.longtasks.map((t) => [t.start, t.dur]), framesLoad5s: result.framesLoad5s, framesScroll: result.framesScroll, scroll: result.scroll, interaction: result.interaction, idleRun: result.idleRun, idlePaused: result.idlePaused, state: result.state, network: result.network, coffee: undefined }, null, 1))
  console.log('JS coverage', jsCoverage.slice(0, 8), 'CSS coverage', cssCoverage)
  await context.close()
  return context
}

async function runWarm(browser) {
  // fresh context, cold load once to populate localStorage/HTTP cache, then reload
  const headers = { 'user-agent': 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36' }
  const context = await browser.newContext({
    viewport: PROFILE.viewport, deviceScaleFactor: PROFILE.deviceScaleFactor, isMobile: true, hasTouch: true,
    locale: 'ar-EG', timezoneId: 'Africa/Cairo', serviceWorkers: 'block', userAgent: headers['user-agent'],
  })
  context._cacheDisabled = true
  const first = await newInstrumentedPage(context)
  await first.page.goto(BASE + '/', { waitUntil: 'commit' })
  await first.page.waitForTimeout(18000)
  await first.page.close()
  await context.close()

  // same browser but persistent profile not possible; instead single context can't close page/client? reuse below
}

async function runWarmSingle(browser) {
  const context = await browser.newContext({
    viewport: PROFILE.viewport, deviceScaleFactor: PROFILE.deviceScaleFactor, isMobile: true, hasTouch: true,
    locale: 'ar-EG', timezoneId: 'Africa/Cairo', serviceWorkers: 'block',
    userAgent: 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36',
  })
  context._cacheDisabled = true
  const p1 = await newInstrumentedPage(context)
  await p1.page.goto(BASE + '/', { waitUntil: 'commit' })
  console.log('warm: priming load started')
  await p1.page.waitForTimeout(20000)
  await p1.page.close()
  context._cacheDisabled = false
  const { page, client, metrics, collectNetwork, errors } = await newInstrumentedPage(context)
  // newInstrumentedPage sets cacheDisabled based on context._cacheDisabled
  const t0 = Date.now()
  await page.goto(BASE + '/', { waitUntil: 'commit' })
  console.log('warm second commit', Date.now() - t0, 'ms')
  await page.waitForTimeout(10000)
  const lab = await page.evaluate(() => ({ ...window.__m }))
  const state = await page.evaluate(() => ({ productCards: document.querySelectorAll('.product-card').length, loadedImgs: [...document.querySelectorAll('img')].filter((i) => i.complete && i.naturalWidth > 0).length, nodes: document.querySelectorAll('*').length }))
  const reqList = collectNetwork()
  const totalEncoded = reqList.reduce((s, r) => s + (r.encodedBytes || 0), 0)
  const cached = reqList.filter((r) => r.fromDisk || r.fromCache || r.fromSW || r.headers?.['x-from-cache'])
  const result = {
    profile: PROFILE, state, paints: lab.paints, lcp: lab.lcp, marks: lab.marks,
    cls: lab.cls.reduce((a, b) => a + b, 0), longtasks: lab.longtasks.map((t) => ({ start: t.start, dur: t.dur })), loaf: lab.loaf.map((l) => ({ start: l.start, dur: l.dur, blocking: l.blocking, scripts: l.scripts })),
    tbt: lab.longtasks.reduce((s, t) => s + Math.max(0, t.dur - 50), 0), frames: summarizeFrames(lab.frames),
    network: { count: reqList.length, totalEncoded, fromCache: cached.length, byType: Object.fromEntries(Object.entries(reqList.reduce((acc, r) => { const k = r.type || 'Other'; acc[k] = acc[k] || { count: 0, bytes: 0 }; acc[k].count++; acc[k].bytes += r.encodedBytes || 0; return acc }, {})).map(([k, v]) => [k, v])) },
    requests: reqList, errors,
  }
  fs.writeFileSync(path.join(OUT, 'warm.json'), JSON.stringify(result, null, 2))
  console.log('WARM', JSON.stringify({ paints: result.paints, lcp: result.lcp, marks: result.marks, cls: result.cls, tbt: result.tbt, longtasks: result.longtasks, frames: result.frames, state, network: result.network }, null, 1))
  console.log('WARM reqs', reqList.map((q) => `${Math.round((q.t - reqList[0].t) * 1000)}ms ${q.type} ${q.status || q.failed || ''} ${q.encodedBytes || 0} ${q.fromDisk ? 'DISK' : q.fromCache ? 'MEM' : ''} ${q.url.replace(BASE, '').slice(0, 80)}`).join('\n'))
  await context.close()
}

const mode = process.env.MODE || 'cold'
const browser = await chromium.launch()
try {
  if (mode === 'cold') await runCold(browser)
  else await runWarmSingle(browser)
} finally {
  await browser.close()
}

import { chromium } from 'playwright'
import fs from 'node:fs'
import path from 'node:path'

const BASE = process.env.LAB_URL || 'http://127.0.0.1:4181'
const OUT = path.resolve('.perf')
const UA = 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36'

const INIT = () => {
  const m = (window.__m = { lcp: [], cls: 0, longtasks: [], loaf: [], paints: {}, frames: [], marks: [] })
  const mark = (name) => m.marks.push({ name, t: +performance.now().toFixed(1) })
  mark('init')
  try {
    new PerformanceObserver((l) => { for (const e of l.getEntries()) m.lcp.push({ t: +e.startTime.toFixed(1), size: e.size, tag: e.element?.tagName, cls: typeof e.element?.className === 'string' ? e.element.className.slice(0, 40) : null, url: e.url || null }) }).observe({ type: 'largest-contentful-paint', buffered: true })
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) m.cls += e.value }).observe({ type: 'layout-shift', buffered: true })
    new PerformanceObserver((l) => { for (const e of l.getEntries()) m.longtasks.push([+e.startTime.toFixed(1), +e.duration.toFixed(1)]) }).observe({ type: 'longtask', buffered: true })
    new PerformanceObserver((l) => { for (const e of l.getEntries()) m.loaf.push({ s: +e.startTime.toFixed(1), d: +e.duration.toFixed(1), b: +e.blockingDuration.toFixed(1), scripts: (e.scripts || []).map((s) => ({ f: s.sourceFunctionName, u: (s.sourceURL || '').split('/').pop(), d: +s.duration.toFixed(1), inv: s.invoker })) }) }).observe({ type: 'long-animation-frame', buffered: true })
    new PerformanceObserver((l) => { for (const e of l.getEntries()) m.paints[e.name] = +e.startTime.toFixed(1) }).observe({ type: 'paint', buffered: true })
  } catch (e) { m.err = String(e) }
  const frames = (window.__frames = [])
  let last = performance.now()
  const tick = (t) => { frames.push([Math.round(t), +(t - last).toFixed(2)]); last = t; requestAnimationFrame(tick) }
  requestAnimationFrame(tick)
}

function summarize(frames, from, to) {
  const dt = frames.filter(([t]) => t >= from && t <= to).map(([, d]) => d)
  if (!dt.length) return { n: 0 }
  const s = [...dt].sort((a, b) => a - b)
  const q = (p) => s[Math.min(s.length - 1, Math.floor(s.length * p))]
  return { n: dt.length, p50: q(0.5), p95: q(0.95), worst: Math.max(...dt), over33: dt.filter((x) => x > 33).length, over50: dt.filter((x) => x > 50).length, over100: dt.filter((x) => x > 100).length }
}

const browser = await chromium.launch()
const context = await browser.newContext({ viewport: { width: 412, height: 823 }, deviceScaleFactor: 2.625, isMobile: true, hasTouch: true, locale: 'ar-EG', timezoneId: 'Africa/Cairo', serviceWorkers: 'block', userAgent: UA })
const page = await context.newPage()
const client = await context.newCDPSession(page)
await client.send('Network.enable')
await client.send('Network.setCacheDisabled', { cacheDisabled: true })
await client.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: Math.round((1.6 * 1024 * 1024) / 8), uploadThroughput: Math.round((750 * 1024) / 8), connectionType: 'cellular4g' })
await client.send('Emulation.setCPUThrottlingRate', { rate: 4 })
await client.send('Performance.enable')
const reqs = []
let navCount = 0
client.on('Network.requestWillBeSent', (e) => { if (e.requestId) reqs.push({ nav: navCount, url: e.request.url, type: e.type, t: e.timestamp }) })
client.on('Network.responseReceived', (e) => { const r = reqs.findLast((x) => x.url === e.response.url); if (r) { r.status = e.response.status; r.fromDisk = e.response.fromDiskCache } })
await page.addInitScript(INIT)

const metrics = async () => { const { metrics: mm } = await client.send('Performance.getMetrics'); return Object.fromEntries(mm.map((x) => [x.name, x.value])) }
async function scrollPass(label) {
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.waitForTimeout(900)
  const start = await page.evaluate(() => Math.round(performance.now()))
  const maxY = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)
  await page.mouse.move(206, 400)
  let y = 0
  for (let i = 0; i < 40 && y < maxY; i++) {
    await page.mouse.wheel(0, 400)
    await page.waitForTimeout(90)
    y = await page.evaluate(() => Math.round(window.scrollY))
  }
  const end = await page.evaluate(() => Math.round(performance.now()))
  const frames = await page.evaluate(() => window.__frames)
  await page.waitForTimeout(600)
  return { label, y, maxY, ms: end - start, frames: summarize(frames, start, end) }
}

// --- Phase A: cold load + scroll passes + clean idle
const t0 = Date.now()
await page.goto(BASE + '/', { waitUntil: 'commit' })
await page.waitForTimeout(15000)
const scroll1 = await scrollPass('pass1-after-reveals-pending')
const scroll2 = await scrollPass('pass2-reveals-done')
await page.evaluate(() => window.scrollTo(0, 0))
await page.waitForTimeout(1200)
const mi0 = await metrics()
const idleStart = await page.evaluate(() => Math.round(performance.now()))
await page.waitForTimeout(4000)
const mi1 = await metrics()
const framesAfter = await page.evaluate(() => window.__frames)
const idle = {
  ms: 4000,
  taskMs: +((mi1.TaskDuration - mi0.TaskDuration) * 1000).toFixed(1),
  scriptMs: +((mi1.ScriptDuration - mi0.ScriptDuration) * 1000).toFixed(1),
  styleMs: +((mi1.RecalcStyleDuration - mi0.RecalcStyleDuration) * 1000).toFixed(1),
  layoutMs: +((mi1.LayoutDuration - mi0.LayoutDuration) * 1000).toFixed(1),
  frames: summarize(framesAfter, idleStart, idleStart + 4000),
  activeAnims: await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').map((a) => a.animationName || a.id)),
}
const coldLab = await page.evaluate(() => ({ lcp: window.__m.lcp.slice(-3), paints: window.__m.paints, cls: window.__m.cls, longtasks: window.__m.longtasks }))
console.log('COLD', Date.now() - t0, JSON.stringify({ coldLab, scroll1, scroll2, idle }, null, 1))

// --- Phase B: same-tab reload (warm cache + localStorage + sessionStorage skips splash)
navCount = 1
await client.send('Network.setCacheDisabled', { cacheDisabled: false })
await page.reload({ waitUntil: 'commit' })
await page.waitForTimeout(9000)
const warmLab = await page.evaluate(() => ({ lcp: window.__m.lcp.slice(-3), paints: window.__m.paints, cls: window.__m.cls, longtasks: window.__m.longtasks, loaf: window.__m.loaf, marks: window.__m.marks, frames: window.__frames.slice(0, 600) }))
const warmReqs = reqs.filter((r) => r.nav === 1)
const warmSummary = {
  paints: warmLab.paints, lcp: warmLab.lcp, cls: warmLab.cls,
  tbt: warmLab.longtasks.reduce((s, [, d]) => s + Math.max(0, d - 50), 0),
  longtasks: warmLab.longtasks.map(([s, d]) => ({ start: s, dur: d })),
  loaf: warmLab.loaf.filter((l) => l.d > 60).map((l) => ({ s: l.s, d: l.d, b: l.b, scripts: l.scripts })),
  frames: summarize(warmLab.frames, 0, 9000),
  net: { count: warmReqs.length, byType: Object.fromEntries(Object.entries(warmReqs.reduce((a, r) => { const k = r.type || 'Other'; a[k] = a[k] || { count: 0, fromDisk: 0 }; a[k].count++; if (r.fromDisk) a[k].fromDisk++; return a }, {}))) },
  nonDiskFetches: warmReqs.filter((r) => r.type === 'Fetch' || r.type === 'Document' || r.type === 'Other').map((r) => [Math.round((r.t - warmReqs[0].t) * 1000), r.type, r.url.replace(/^https?:\/\/[^/]+/, '').slice(0, 80)]),
  reqs: warmReqs.map((r) => ({ type: r.type, status: r.status, fromDisk: !!r.fromDisk, url: r.url.replace(BASE, '') })),
}
fs.writeFileSync(path.join(OUT, 'warm2.json'), JSON.stringify({ coldLab, scroll1, scroll2, idle, warmSummary }, null, 2))
console.log('WARM', JSON.stringify({ ...warmSummary, reqs: undefined }, null, 1))
await context.close()
await browser.close()

/* CPU profile of a scroll pass, per page.
 *
 * Answers "what JS actually runs on every scroll frame?" — the driver harness
 * showed ~3ms of script per frame on the homepage at 1x CPU, with no inline
 * style writes, so the cost is JS work inside scroll/rAF callbacks.
 *
 * Usage: LAB_URL=http://127.0.0.1:4180 LAB_VIEWPORT=desktop node perf-lab/scroll-cpu-lab.mjs
 */
import { chromium } from 'playwright'
import fs from 'node:fs'
import path from 'node:path'

const BASE = process.env.LAB_URL || 'http://127.0.0.1:4180'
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

const PAGES = [
  { name: 'home', url: '/' },
  { name: 'collection', url: '/collection' },
  { name: 'offers', url: '/offers' },
]

// Scroll driver that also marks which callbacks are registered per frame.
const DRIVER = () => {
  window.__scrollStats = { rafCallbacks: 0, scrollListeners: 0, scrollEvents: 0, resizeEvents: 0, ioCallbacks: 0, moCallbacks: 0 }
  const S = window.__scrollStats

  const origRaf = window.requestAnimationFrame.bind(window)
  window.requestAnimationFrame = (cb) => {
    S.rafCallbacks++
    return origRaf(cb)
  }
  const origAdd = EventTarget.prototype.addEventListener
  EventTarget.prototype.addEventListener = function (type, ...rest) {
    if (type === 'scroll') S.scrollListeners++
    if (type === 'resize') S.resizeListeners = (S.resizeListeners || 0) + 1
    return origAdd.call(this, type, ...rest)
  }
  window.addEventListener('scroll', () => { S.scrollEvents++ }, true)
  window.addEventListener('resize', () => { S.resizeEvents++ }, true)
  const OrigIO = window.IntersectionObserver
  window.IntersectionObserver = function (cb, opts) {
    S.ioObservers = (S.ioObservers || 0) + 1
    return new OrigIO((entries, obs) => { S.ioCallbacks += entries.length; return cb(entries, obs) }, opts)
  }
  window.IntersectionObserver.prototype = OrigIO.prototype
  const OrigMO = window.MutationObserver
  window.MutationObserver = function (cb) {
    S.moObservers = (S.moObservers || 0) + 1
    return new OrigMO((recs, obs) => { S.moCallbacks += recs.length; return cb(recs, obs) })
  }
  window.MutationObserver.prototype = OrigMO.prototype

  window.__drive = async ({ px, settleMs }) => {
    const frames = []
    const at = []
    const wait = (ms) => new Promise((r) => setTimeout(r, ms))
    await wait(settleMs)
    // Cache the scroll extent: reading scrollHeight every frame is itself a
    // forced layout, which would show up as harness cost in the profile.
    let max = document.documentElement.scrollHeight - window.innerHeight
    const pass = (dir) => new Promise((resolve) => {
      let last = performance.now()
      let n = 0
      const tick = (t) => {
        frames.push(+(t - last).toFixed(2)); at.push(Math.round(t)); last = t
        window.scrollTo(0, Math.max(0, Math.min(max, window.scrollY + dir * px)))
        if (++n % 60 === 0) max = document.documentElement.scrollHeight - window.innerHeight
        const done = dir > 0 ? window.scrollY >= max - 1 : window.scrollY <= 1
        if (done) resolve(); else requestAnimationFrame(tick)
      }
      requestAnimationFrame(tick)
    })
    await pass(1)
    await wait(120)
    await pass(-1)
    await wait(120)
    return { frames, at }
  }
}

async function runPage(browser, def) {
  const context = await browser.newContext({
    viewport: VIEWPORT, deviceScaleFactor: DPR, isMobile: MOBILE, hasTouch: MOBILE,
    serviceWorkers: 'block', locale: 'ar-EG', userAgent: UA,
  })
  const page = await context.newPage()
  const client = await context.newCDPSession(page)
  await client.send('Performance.enable')
  await client.send('Profiler.enable')
  await client.send('Profiler.setSamplingInterval', { interval: 300 })
  if (THROTTLE > 1) await client.send('Emulation.setCPUThrottlingRate', { rate: THROTTLE })
  await page.addInitScript(DRIVER)

  await page.goto(BASE + def.url, { waitUntil: 'load', timeout: 60_000 })
  await page.waitForTimeout(6000)

  const before = await page.evaluate(() => JSON.parse(JSON.stringify(window.__scrollStats)))
  const m0 = await client.send('Performance.getMetrics')

  await client.send('Profiler.start')
  const res = await page.evaluate(({ px, settleMs }) => window.__drive({ px, settleMs }), { px: 22, settleMs: 100 })
  const { profile } = await client.send('Profiler.stop')

  const m1 = await client.send('Performance.getMetrics')
  const after = await page.evaluate(() => JSON.parse(JSON.stringify(window.__scrollStats)))
  const M = (r) => Object.fromEntries(r.metrics.map((x) => [x.name, x.value]))
  const a = M(m0); const b = M(m1)
  const d = {}
  for (const k of Object.keys(b)) if (typeof b[k] === 'number' && typeof a[k] === 'number') d[k] = b[k] - a[k]

  await context.close()

  // Self time per function, but only for samples inside our scroll window.
  const nodes = new Map(profile.nodes.map((n) => [n.id, n]))
  const self = new Map()
  const dt = profile.timeDeltas || []
  const samples = profile.samples || []
  for (let i = 0; i < samples.length; i++) {
    const n = nodes.get(samples[i])
    if (!n) continue
    const cf = n.callFrame
    const key = `${cf.functionName || '(anon)'}  ${(cf.url || '').split('/').pop()}:${cf.lineNumber + 1}`
    self.set(key, (self.get(key) || 0) + (dt[i] || 0))
  }
  const totalUs = [...self.values()].reduce((x, y) => x + y, 0)
  const top = [...self.entries()].sort((x, y) => y[1] - x[1]).slice(0, 30)
    .map(([k, us]) => ({ fn: k, ms: +(us / 1000).toFixed(1), pct: +((us / totalUs) * 100).toFixed(1) }))

  return {
    page: def.name,
    frames: res.frames.length,
    scrollSpanMs: res.at.length ? res.at[res.at.length - 1] - res.at[0] : 0,
    profileTotalMs: +(totalUs / 1000).toFixed(1),
    scriptMs: +(d.ScriptDuration * 1000).toFixed(1),
    taskMs: +(d.TaskDuration * 1000).toFixed(1),
    styleMs: +(d.RecalcStyleDuration * 1000).toFixed(1),
    layoutMs: +(d.LayoutDuration * 1000).toFixed(1),
    jsPerFrameMs: res.frames.length ? +(((d.ScriptDuration * 1000) / res.frames.length)).toFixed(2) : 0,
    stats: {
      rafCallbacksDuringScroll: after.rafCallbacks - before.rafCallbacks,
      scrollListenersTotal: after.scrollListeners,
      scrollEventsDuringScroll: after.scrollEvents - before.scrollEvents,
      ioObserversTotal: after.ioObservers || 0,
      ioCallbacksDuringScroll: after.ioCallbacks - before.ioCallbacks,
      moObserversTotal: after.moObservers || 0,
      moCallbacksDuringScroll: after.moCallbacks - before.moCallbacks,
    },
    top,
  }
}

const browser = await chromium.launch()
const out = []
for (const def of PAGES) {
  process.stdout.write(`${def.name.padEnd(11)} ... `)
  const r = await runPage(browser, def)
  out.push(r)
  console.log(`frames=${r.frames} js/frame=${r.jsPerFrameMs}ms script=${r.scriptMs}ms task=${r.taskMs}ms style=${r.styleMs}ms layout=${r.layoutMs}ms | raf=${r.stats.rafCallbacksDuringScroll} scrollEvents=${r.stats.scrollEventsDuringScroll} scrollListeners=${r.stats.scrollListenersTotal} ioObs=${r.stats.ioObserversTotal} ioCb=${r.stats.ioCallbacksDuringScroll} moCb=${r.stats.moCallbacksDuringScroll}`)
}
await browser.close()
fs.writeFileSync(path.join(OUT, `scroll-cpu-${TAG}.json`), JSON.stringify(out, null, 2))
console.log('\n-- top self time during the scroll window --')
for (const r of out) {
  console.log(`\n[${r.page}]  (profile ${r.profileTotalMs}ms total)`)
  for (const t of r.top.slice(0, 18)) console.log(`   ${String(t.ms).padStart(7)}ms ${String(t.pct).padStart(5)}%  ${t.fn}`)
}
console.log('\nwrote', path.join(OUT, `scroll-cpu-${TAG}.json`))

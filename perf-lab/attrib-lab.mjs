/* Attribution lab: names the source of forced synchronous layout and of every
 * animation on the Home page.
 *
 * Instruments, before app code runs:
 *   - layout-reading getters (getBoundingClientRect, offsetWidth/Height/Top/Left,
 *     clientWidth/Height, scrollWidth/Height/Top/Left, getComputedStyle)
 *     -> counts, timeline, and a call stack per site
 *   - Element.animate()  -> WAAPI starts (so "Framer used the compositor" vs
 *     "Framer drove JS rAF" is a measurement, not a guess)
 *   - every inline style write, with its timestamp
 *
 * Usage: LAB_URL=http://127.0.0.1:4174 node perf-lab/attrib-lab.mjs [label]
 */
import { chromium } from 'playwright'
import fs from 'node:fs'
import path from 'node:path'

const BASE = process.env.LAB_URL || 'http://127.0.0.1:4174'
const OUT = path.resolve('perf-lab/out')
fs.mkdirSync(OUT, { recursive: true })
const LABEL = process.argv[2] || 'attrib'
const THROTTLE = Number(process.env.LAB_THROTTLE || 4)

const INSTRUMENT = () => {
  const lab = {
    reads: [], writes: [], animates: [], frames: [], frameAt: [],
    splashGone: null, observers: 0, rafCount: 0, started: performance.now(),
  }
  window.__lab = lab

  const tag = (el) => {
    try {
      if (!el || !el.tagName) return String(el)
      const cls = typeof el.className === 'string' ? el.className.trim().split(/\s+/).slice(0, 2).join('.') : ''
      return `${el.tagName.toLowerCase()}${cls ? '.' + cls : ''}`
    } catch { return '?' }
  }
  const stackOf = () => {
    const s = new Error().stack || ''
    return s.split('\n').slice(2, 7).map((l) => l.trim().replace(/^at\s+/, '').replace(/\(.*[\\/]/, '(')).join(' <- ')
  }
  const record = (kind, el, extra) => {
    const t = performance.now()
    lab.reads.push({ t: Math.round(t), kind, el: tag(el), stack: stackOf(), ...extra })
  }

  const wrapGetter = (proto, prop, kind) => {
    try {
      const desc = Object.getOwnPropertyDescriptor(proto, prop)
      if (!desc || !desc.get) return
      Object.defineProperty(proto, prop, {
        ...desc,
        get() { record(kind, this); return desc.get.call(this) },
      })
    } catch (e) { lab.reads.push({ t: 0, kind: 'wrap-failed:' + prop, el: String(e.message) }) }
  }
  const wrapMethod = (proto, name, kind) => {
    try {
      const orig = proto[name]
      if (typeof orig !== 'function') return
      proto[name] = function (...args) { record(kind, this, { args: args.length }); return orig.apply(this, args) }
    } catch (e) { lab.reads.push({ t: 0, kind: 'wrap-failed:' + name, el: String(e.message) }) }
  }

  wrapMethod(Element.prototype, 'getBoundingClientRect', 'getBoundingClientRect')
  for (const p of ['offsetWidth', 'offsetHeight', 'offsetTop', 'offsetLeft', 'offsetParent']) wrapGetter(HTMLElement.prototype, p, p)
  for (const p of ['clientWidth', 'clientHeight', 'clientTop', 'clientLeft', 'scrollWidth', 'scrollHeight', 'scrollTop', 'scrollLeft']) wrapGetter(Element.prototype, p, p)
  for (const p of ['innerWidth', 'innerHeight']) wrapGetter(window, p, p)
  wrapMethod(window, 'getComputedStyle', 'getComputedStyle')
  wrapMethod(CSSStyleDeclaration.prototype, 'getPropertyValue', 'getPropertyValue')

  // WAAPI starts: proves whether an animation was handed to the compositor.
  try {
    const origAnimate = Element.prototype.animate
    Element.prototype.animate = function (keyframes, options) {
      const anim = origAnimate.call(this, keyframes, options)
      lab.animates.push({ t: Math.round(performance.now()), el: tag(this), props: Object.keys(keyframes[0] || keyframes || {}), dur: JSON.stringify(options).slice(0, 120) })
      return anim
    }
  } catch { /* ignore */ }

  try {
    const OrigIO = window.IntersectionObserver
    window.IntersectionObserver = function (...args) { lab.observers++; return new OrigIO(...args) }
    window.IntersectionObserver.prototype = OrigIO.prototype
  } catch { /* ignore */ }

  const attach = () => {
    if (!document.documentElement) return requestAnimationFrame(attach)
    new MutationObserver((records) => {
      for (const r of records) {
        const el = r.target
        lab.writes.push({ t: Math.round(performance.now()), el: tag(el), style: (el.getAttribute('style') || '').slice(0, 90) })
      }
    }).observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ['style'] })
    const watchSplash = () => {
      if (!document.body) return requestAnimationFrame(watchSplash)
      new MutationObserver(() => {
        if (!document.querySelector('.melano-home-intro') && lab.splashGone === null) lab.splashGone = Math.round(performance.now())
      }).observe(document.body, { childList: true, subtree: true })
    }
    watchSplash()
  }
  requestAnimationFrame(attach)

  let last = performance.now()
  const tick = (t) => { lab.rafCount++; lab.frames.push(+(t - last).toFixed(2)); lab.frameAt.push(Math.round(t)); last = t; requestAnimationFrame(tick) }
  requestAnimationFrame(tick)
}

const browser = await chromium.launch()
const context = await browser.newContext({
  viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true,
  serviceWorkers: 'block',
  userAgent: 'Mozilla/5.0 (Linux; Android 12; Pixel 5) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Mobile Safari/537.36',
})
const page = await context.newPage()
const client = await context.newCDPSession(page)
await client.send('Emulation.setCPUThrottlingRate', { rate: THROTTLE })
await page.addInitScript(INSTRUMENT)

await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' })
await page.waitForTimeout(7000)
const duringLoad = await page.evaluate(() => ({ reads: window.__lab.reads.length, writes: window.__lab.writes.length, animates: window.__lab.animates.length }))

await page.evaluate(() => {
  const lab = window.__lab
  lab.reads = []; lab.writes = []; lab.animates = []
})
const t0 = Date.now()
const h = await page.evaluate(() => document.documentElement.scrollHeight)
for (let y = 0; y <= h; y += 350) { await page.evaluate((yy) => window.scrollTo(0, yy), y); await page.waitForTimeout(70) }
await page.waitForTimeout(300)
for (let y = h; y >= 0; y -= 350) { await page.evaluate((yy) => window.scrollTo(0, yy), y); await page.waitForTimeout(70) }
await page.waitForTimeout(500)
const scrollMs = Date.now() - t0

const data = await page.evaluate(() => {
  const lab = window.__lab
  return {
    splashGone: lab.splashGone,
    observers: lab.observers,
    rafCount: lab.rafCount,
    reads: lab.reads, writes: lab.writes, animates: lab.animates,
    frames: lab.frames, frameAt: lab.frameAt,
  }
})
await context.close()
await browser.close()

function groupBy(list, keyFn) {
  const m = new Map()
  for (const x of list) { const k = keyFn(x); if (!m.has(k)) m.set(k, { count: 0, first: Infinity, last: 0, sample: x }); const e = m.get(k); e.count++; e.first = Math.min(e.first, x.t); e.last = Math.max(e.last, x.t) }
  return [...m.entries()].map(([k, v]) => ({ key: k, ...v })).sort((a, b) => b.count - a.count)
}

const report = {
  label: LABEL, throttle: THROTTLE, base: BASE,
  duringLoad, scrollMs,
  splashGone: data.splashGone,
  observers: data.observers,
  readsDuringScroll: data.reads.length,
  writesDuringScroll: data.writes.length,
  animatesDuringScroll: data.animates.length,
  readsByKind: groupBy(data.reads, (r) => r.kind).slice(0, 20),
  readsByElement: groupBy(data.reads, (r) => `${r.kind}  ${r.el}`).slice(0, 25),
  readsByStack: groupBy(data.reads, (r) => r.stack).slice(0, 20).map((r) => ({ count: r.count, first: r.first, last: r.last, stack: r.stack })),
  readsPerFrame: (() => {
    // how many layout reads fall inside each animation frame's time window
    const per = data.frames.map((d, i) => ({ at: data.frameAt[i], ms: d, reads: 0, writes: 0 }))
    for (const r of data.reads) {
      const f = per.find((f2) => f2.at >= r.t && f2.at - f2.ms < r.t)
      if (f) f.reads++
    }
    for (const w of data.writes) {
      const f = per.find((f2) => f2.at >= w.t && f2.at - f2.ms < w.t)
      if (f) f.writes++
    }
    return per.filter((f2) => f2.ms > 33).sort((a, b) => b.ms - a.ms).slice(0, 25)
  })(),
  writeByElement: groupBy(data.writes, (w) => w.el).slice(0, 20).map((w) => ({ el: w.key, count: w.count, first: w.first, last: w.last })),
  animatesByElement: groupBy(data.animates, (a) => `${a.el}  ${JSON.stringify(a.props)}`).slice(0, 25).map((a) => ({ key: a.key, count: a.count, first: a.first, last: a.last })),
  animatesByProp: groupBy(data.animates, (a) => a.props.join(',')).slice(0, 20),
  animatesTimeline: data.animates.slice(0, 120).map((a) => [a.t, a.el, a.props.join(','), a.dur]),
  animatesTotal: data.animates.length,
  frames: {
    n: data.frames.length,
    over33: data.frames.filter((f) => f > 33).length,
    over50: data.frames.filter((f) => f > 50).length,
    worst: Math.max(...data.frames),
    slow: data.frames.map((d, i) => [data.frameAt[i], d]).filter((x) => x[1] > 50).slice(0, 30),
  },
}
fs.writeFileSync(path.join(OUT, `attrib-${LABEL}.json`), JSON.stringify(report, null, 2))

console.log(`\n==== ${LABEL} (cpu ${THROTTLE}x) ====`)
console.log('splashGone', report.splashGone, 'ms | IntersectionObservers created:', report.observers)
console.log('during load (first 7s):', JSON.stringify(duringLoad))
console.log('during scripted scroll:', report.readsDuringScroll, 'layout reads,', report.writesDuringScroll, 'style writes,', report.animatesDuringScroll, 'WAAPI starts')
console.log('\n-- layout reads by kind (scroll window) --')
for (const r of report.readsByKind) console.log(`  ${String(r.count).padStart(6)}  ${r.key}   (${r.first}->${r.last}ms)`)
console.log('\n-- layout reads by element --')
for (const r of report.readsByElement) console.log(`  ${String(r.count).padStart(6)}  ${r.key}`)
console.log('\n-- layout reads by call stack --')
for (const r of report.readsByStack) console.log(`  ${String(r.count).padStart(6)}  (${r.first}->${r.last}ms)  ${r.stack}`)
console.log('\n-- frames >33ms with read/write load inside them --')
for (const f of report.readsPerFrame) console.log(`  at ${String(f.at).padStart(7)}ms frame=${String(f.ms).padStart(7)}ms  reads=${String(f.reads).padStart(5)} writes=${String(f.writes).padStart(5)}`)
console.log('\n-- WAAPI animations by element/props --')
for (const a of report.animatesByElement) console.log(`  ${String(a.count).padStart(5)}  ${a.key}`)
console.log('\n-- WAAPI animations by animated properties --')
for (const a of report.animatesByProp) console.log(`  ${String(a.count).padStart(5)}  ${a.key}`)
console.log('\n-- style writes by element --')
for (const w of report.writeByElement) console.log(`  ${String(w.count).padStart(5)}  ${w.el}  (${w.first}->${w.last}ms)`)
console.log('\n-- frames --', JSON.stringify(report.frames))

/* Home-page scroll A/B, round 2: targeted arms for the two suspects round 1
 * surfaced (the hero's infinite gold-bloom keyframe, and the scroll-linked
 * parallax measurement), plus the reveal layer and the promo banner.
 *
 * Usage: LAB_URL=http://127.0.0.1:4180 REPS=3 node perf-lab/home-scroll-ab2.mjs
 */
import { chromium } from 'playwright'
import fs from 'node:fs'
import path from 'node:path'

const BASE = process.env.LAB_URL || 'http://127.0.0.1:4180'
const REPS = Number(process.env.REPS || 3)
const THROTTLE = Number(process.env.LAB_THROTTLE || 1)
const MOBILE = (process.env.LAB_VIEWPORT || 'desktop') === 'mobile'
const TAG = process.env.LAB_TAG || (MOBILE ? 'mobile' : 'desktop')
const OUT = path.resolve('perf-lab/out')

// Forcing the compact media query false/true at the matchMedia level toggles
// `useScrollParallaxEnabled` without changing the layout viewport.
const forceCompact = (on) => `(() => {
  const orig = window.matchMedia.bind(window)
  window.matchMedia = (q) => {
    if (typeof q === 'string' && q.includes('max-width: 768px')) {
      const m = orig(q)
      return new Proxy(m, { get(t, k) {
        if (k === 'matches') return ${on}
        const v = t[k]
        return typeof v === 'function' ? v.bind(t) : v
      } })
    }
    return orig(q)
  }
})()`

const ARMS = {
  baseline: {},

  // Round-1 winner, re-confirmed.
  'no-bloom': { css: '.home-hero__gold-bloom{animation:none !important}' },
  'no-marquee': { css: '.home-brands div{animation:none !important}' },
  'no-both-anims': { css: '.home-hero__gold-bloom,.home-brands div{animation:none !important}' },

  // Scroll-linked parallax off without changing the viewport (app reads the
  // compact media query to decide). Layout stays desktop.
  'parallax-off': { init: forceCompact(true) },

  // The promo banner as a whole: 400px box, absolute 1200x1200 image, own
  // `content-visibility` + `contain`, and its own target-scoped useScroll.
  'no-promo': { css: '.home-promo{display:none !important}' },

  // Reveal entrance layer (Framer writes opacity/transform on the grids).
  'no-reveal': { css: '.home-page [style*="opacity"]{opacity:1 !important;transform:none !important}' },

  // Hero raster (the full-viewport LCP image).
  'no-hero-image': { css: '.home-hero picture{display:none !important}' },

  // Isolate what inside the promo section costs: the section's own height and
  // entrance, versus its 1200x1200 picture, versus the scroll-linked transform
  // on that picture.
  'promo-image-hidden': { css: '.home-promo picture{display:none !important}' },
  'promo-image-static': { css: '.home-promo picture{transform:none !important}' },
  'promo-no-cv': { css: '.home-promo{content-visibility:visible !important}' },

  // Hero internals: the two atelier frames carry infinite drift keyframes
  // (translate + scale) on 700x700 rasters, and the hero picture is the
  // full-viewport raster.
  'no-atelier-frames': { css: '.home-hero__atelier-gallery{display:none !important}' },
  'no-atelier-anim': { css: '.home-hero__atelier-frame--skincare,.home-hero__atelier-frame--fragrance{animation:none !important}' },
  'no-hero-overlay': { css: '.home-hero__overlay{display:none !important}' },

  // The reveal layer's cost, separated from its structure: keep every wrapper
  // and every observer, but pin them at their final state so no animation runs.
  'reveal-final': { css: '.home-page [style*="opacity"]{opacity:1 !important;transform:none !important;transition:none !important}' },

  // --- animation lifecycle bugs (found by anim-lifecycle-lab.mjs) ------------
  // The iOS install sheet never leaves the layer tree: `display: flex` +
  // `opacity: 0` + `position: fixed` + `inset: 0` + `backdrop-filter: blur(6px)`
  // keeps a full-viewport compositing layer alive forever, and its child
  // `.pwa-ios-arrow` runs an infinite bounce inside it.
  'no-ios-overlay': { css: '.pwa-ios-overlay{display:none !important}' },
  'no-ios-arrow-anim': { css: '.pwa-ios-arrow{animation:none !important}' },
  'no-pwa-banner': { css: '.pwa-install-banner{display:none !important}' },

  // The hero's two atelier frames keep their infinite drift while scrolled far
  // off screen: `.home-hero--paused` only suspends the gold bloom.
  'paused-both': {
    css: '.home-hero__atelier-frame--skincare,.home-hero__atelier-frame--fragrance{animation-play-state:paused !important}',
  },

  // Everything the lifecycle audit flagged, fixed together, on top of the
  // reveal layer being settled (the two things a real user cannot see).
  'lifecycle-fix': {
    css: '.pwa-ios-overlay{display:none !important}',
  },

  // Everything decorative off: the floor for this page.
  floor: {
    init: forceCompact(true),
    css: '.home-hero__gold-bloom,.home-brands div{animation:none !important}.home-hero picture,.home-promo picture{display:none !important}.home-page [style*="opacity"]{opacity:1 !important;transform:none !important}',
  },
}

const INSTRUMENT = () => {
  const L = { frames: [], frameAt: [], longTasks: [], loaf: [], running: false, rafId: null }
  window.__lab = L
  try {
    new PerformanceObserver((l) => { for (const e of l.getEntries()) L.longTasks.push([Math.round(e.startTime), Math.round(e.duration)]) })
      .observe({ type: 'longtask', buffered: true })
  } catch { /* ignore */ }
  try {
    new PerformanceObserver((l) => {
      for (const e of l.getEntries()) L.loaf.push({
        start: Math.round(e.startTime), dur: Math.round(e.duration),
        blocking: Math.round(e.blockingDuration || 0),
        styleAndLayout: e.styleAndLayoutStart ? Math.round(e.startTime + e.duration - e.styleAndLayoutStart) : 0,
        scripts: (e.scripts || []).slice(0, 5).map((s) => ({ name: s.name, dur: Math.round(s.duration), invoker: s.invoker, type: s.invokerType, source: (s.sourceURL || '').split('/').pop() })),
      })
    }).observe({ type: 'long-animation-frame', buffered: true })
  } catch { /* ignore */ }
  let last = performance.now()
  const tick = (t) => {
    if (!L.running) return
    L.frames.push(+(t - last).toFixed(2)); L.frameAt.push(Math.round(t)); last = t
    L.rafId = requestAnimationFrame(tick)
  }
  window.__labStart = () => { L.running = true; last = performance.now(); L.frames = []; L.frameAt = []; L.longTasks = []; L.loaf = []; L.t0 = Math.round(performance.now()); L.rafId = requestAnimationFrame(tick) }
  window.__labStop = () => { L.running = false; L.t1 = Math.round(performance.now()); if (L.rafId) cancelAnimationFrame(L.rafId) }
}

const q = (arr, p) => { if (!arr.length) return 0; const s = [...arr].sort((a, b) => a - b); return +s[Math.min(s.length - 1, Math.floor(s.length * p))].toFixed(1) }

async function run(name, arm, rep) {
  const browser = await chromium.launch()
  const context = await browser.newContext({
    viewport: MOBILE ? { width: 390, height: 844 } : { width: 1440, height: 900 },
    deviceScaleFactor: MOBILE ? 3 : 1, isMobile: MOBILE, hasTouch: MOBILE,
    serviceWorkers: 'block', locale: 'ar-EG',
    userAgent: MOBILE
      ? 'Mozilla/5.0 (Linux; Android 12; Pixel 5) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Mobile Safari/537.36'
      : 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36',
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
  await page.waitForTimeout(6500)

  const height = await page.evaluate(() => document.documentElement.scrollHeight)
  const before = await client.send('Performance.getMetrics')
  await page.evaluate(() => window.__labStart())

  const step = 200
  const n = Math.ceil(height / step)
  for (let i = 0; i < n; i++) { await page.mouse.wheel(0, step); await page.waitForTimeout(26) }
  await page.waitForTimeout(200)
  for (let i = 0; i < n; i++) { await page.mouse.wheel(0, -step); await page.waitForTimeout(26) }
  await page.waitForTimeout(400)

  await page.evaluate(() => window.__labStop())
  const after = await client.send('Performance.getMetrics')
  const lab = await page.evaluate(() => ({ frames: window.__lab.frames, frameAt: window.__lab.frameAt, longTasks: window.__lab.longTasks, loaf: window.__lab.loaf, t0: window.__lab.t0, t1: window.__lab.t1 }))
  const M = (r) => Object.fromEntries(r.metrics.map((x) => [x.name, x.value]))
  const a = M(before); const b = M(after)
  const d = {}
  for (const k of Object.keys(b)) if (typeof b[k] === 'number' && typeof a[k] === 'number') d[k] = b[k] - a[k]
  const passes = await page.evaluate(() => ({
    heroTransform: (() => { const e = document.querySelector('.home-hero picture'); return e ? e.getAttribute('style') : null })(),
    promoTransform: (() => { const e = document.querySelector('.home-promo picture'); return e ? e.getAttribute('style') : null })(),
    bloomAnim: (() => { const e = document.querySelector('.home-hero__gold-bloom'); return e ? getComputedStyle(e).animationName : 'absent' })(),
    marqueeAnim: (() => { const e = document.querySelector('.home-brands div'); return e ? getComputedStyle(e).animationName : 'absent' })(),
    runningAnims: document.getAnimations().filter((x) => x.playState === 'running').length,
    height: document.documentElement.scrollHeight,
  }))
  await context.close(); await browser.close()

  const inW = (t) => t >= lab.t0 && t <= lab.t1
  const lt = lab.longTasks.filter(([s, dur]) => inW(s) || inW(s + dur))
  const lf = lab.loaf.filter((e) => inW(e.start) || inW(e.start + e.dur))
  const inv = {}
  for (const e of lf) for (const s of e.scripts) { const k = `${s.type} :: ${s.invoker || s.name} :: ${s.source}`; inv[k] = (inv[k] || 0) + s.dur }

  // Split the scroll pass into the first 2s (hero still on screen) and the rest,
  // because that is where the bloom arm moved the needle.
  const first = lab.frames.filter((_, i) => lab.frameAt[i] - lab.t0 <= 2000)
  const rest = lab.frames.filter((_, i) => lab.frameAt[i] - lab.t0 > 2000)

  return {
    arm: name, rep, height,
    avgFps: lab.frames.length ? +(1000 / (lab.frames.reduce((x, y) => x + y, 0) / lab.frames.length)).toFixed(1) : 0,
    p50: q(lab.frames, 0.5), p90: q(lab.frames, 0.9), p95: q(lab.frames, 0.95),
    worst: lab.frames.length ? +Math.max(...lab.frames).toFixed(1) : 0,
    over33: lab.frames.filter((f) => f > 33.4).length,
    over50: lab.frames.filter((f) => f > 50).length,
    over100: lab.frames.filter((f) => f > 100).length,
    first2s: { n: first.length, fps: first.length ? +(1000 / (first.reduce((x, y) => x + y, 0) / first.length)).toFixed(1) : 0, over50: first.filter((f) => f > 50).length, worst: first.length ? +Math.max(...first).toFixed(1) : 0 },
    rest: { n: rest.length, fps: rest.length ? +(1000 / (rest.reduce((x, y) => x + y, 0) / rest.length)).toFixed(1) : 0, over50: rest.filter((f) => f > 50).length },
    longTasks: lt.length, longTaskMs: lt.reduce((s, [, dur]) => s + dur, 0),
    loafN: lf.length, loafBlocking: lf.reduce((s, e) => s + e.blocking, 0), loafStyleLayout: lf.reduce((s, e) => s + e.styleAndLayout, 0),
    loafInvokers: Object.entries(inv).sort((x, y) => y[1] - x[1]).slice(0, 8),
    layoutMs: +(d.LayoutDuration * 1000).toFixed(1), styleMs: +(d.RecalcStyleDuration * 1000).toFixed(1),
    scriptMs: +(d.ScriptDuration * 1000).toFixed(1), taskMs: +(d.TaskDuration * 1000).toFixed(1),
    recalcStyleCount: d.RecalcStyleCount, layoutCount: d.LayoutCount,
    passes,
  }
}

const names = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(ARMS)
const results = []
for (let rep = 1; rep <= REPS; rep++) {
  for (const name of names) {
    if (!(name in ARMS)) { console.error('unknown arm', name); continue }
    process.stdout.write(`rep${rep} ${name.padEnd(16)} ... `)
    try {
      const r = await run(name, ARMS[name], rep)
      results.push(r)
      console.log(`fps=${String(r.avgFps).padStart(5)} p95=${String(r.p95).padStart(6)} worst=${String(r.worst).padStart(7)} >50=${String(r.over50).padStart(2)} >100=${String(r.over100).padStart(2)} | first2s fps=${String(r.first2s.fps).padStart(5)} >50=${String(r.first2s.over50).padStart(2)} | task=${String(r.taskMs).padStart(7)} style=${String(r.styleMs).padStart(7)} layout=${String(r.layoutMs).padStart(6)} recalc=${String(r.recalcStyleCount).padStart(5)} | loafSL=${String(r.loafStyleLayout).padStart(4)}`)
    } catch (e) { console.log('FAILED', e.message) }
  }
}
fs.writeFileSync(path.join(OUT, `home-scroll-ab2-${TAG}.json`), JSON.stringify(results, null, 2))

const med = (arr) => { const s = arr.filter((x) => typeof x === 'number').sort((a, b) => a - b); return s.length ? +(s[Math.floor(s.length / 2)]).toFixed(1) : null }
const agg = {}
for (const r of results) (agg[r.arm] = agg[r.arm] || []).push(r)
console.log('\n================ MEDIANS (desktop 1440x900, cpu ' + THROTTLE + 'x) ================')
const rows = Object.entries(agg).map(([arm, rs]) => {
  const p = (f) => med(rs.map(f).filter((v) => v != null))
  return {
    arm, fps: p((r) => r.avgFps), p95: p((r) => r.p95), worst: p((r) => r.worst),
    over33: p((r) => r.over33), over50: p((r) => r.over50), over100: p((r) => r.over100),
    first2sFps: p((r) => r.first2s.fps), first2sOver50: p((r) => r.first2s.over50),
    longTasks: p((r) => r.longTasks), taskMs: p((r) => r.taskMs), scriptMs: p((r) => r.scriptMs),
    styleMs: p((r) => r.styleMs), layoutMs: p((r) => r.layoutMs), recalcStyle: p((r) => r.recalcStyleCount),
    loafStyleLayout: p((r) => r.loafStyleLayout),
  }
})
console.table(rows)
const base = rows.find((r) => r.arm === 'baseline')
console.log('\n-- delta vs baseline --')
for (const r of rows) {
  if (r.arm === 'baseline') continue
  console.log(`  ${r.arm.padEnd(16)} fps ${(r.fps - base.fps >= 0 ? '+' : '')}${(r.fps - base.fps).toFixed(1)}  first2s ${(r.first2sFps - base.first2sFps >= 0 ? '+' : '')}${(r.first2sFps - base.first2sFps).toFixed(1)}  over50 ${r.over50 - base.over50 >= 0 ? '+' : ''}${r.over50 - base.over50}  style ${(r.styleMs - base.styleMs).toFixed(1)}ms  layout ${(r.layoutMs - base.layoutMs).toFixed(1)}ms  loafSL ${(r.loafStyleLayout - base.loafStyleLayout).toFixed(0)}ms`)
}
console.log('\n-- baseline passes / LoAF invokers --')
console.log(JSON.stringify(agg.baseline?.[0]?.passes))
console.log(JSON.stringify(agg.baseline?.[0]?.loafInvokers, null, 1))
console.log('\nwrote', path.join(OUT, `home-scroll-ab2-${TAG}.json`))

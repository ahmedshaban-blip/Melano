/* Home-page entrance-animation lab (v2).
 *
 * One run measures: per-frame deltas with timestamps, long tasks, Long Animation
 * Frames (script vs style/layout attribution), every inline style/class write
 * keyed by element, and the live-animation count over time.
 *
 * Variants neutralise ONE suspect at a time (CSS, network, or behaviour) so the
 * ranking of causes is causal rather than a guess.
 *
 * Usage:
 *   node perf-lab/animation-lab.mjs                 # all variants, 1 rep
 *   node perf-lab/animation-lab.mjs baseline no-gold-bloom
 *   LAB_URL=http://127.0.0.1:4174 REPS=3 node perf-lab/animation-lab.mjs
 */
import { chromium } from 'playwright'
import fs from 'node:fs'
import path from 'node:path'

const BASE = process.env.LAB_URL || 'http://127.0.0.1:4173'
const OUT = path.resolve('perf-lab/out')
const REPS = Number(process.env.REPS || 1)
const BLOCK_SW = process.env.LAB_BLOCK_SW !== '0'
fs.mkdirSync(OUT, { recursive: true })

const VARIANTS = {
  baseline: {},

  // ---- CSS ablations -------------------------------------------------------
  'no-css-animations': { css: '*{animation:none !important}' },
  'no-gold-bloom': { css: '.home-hero__gold-bloom{display:none !important;animation:none !important}' },
  'no-text-shadow': {
    css: '.home-hero__content h1,.home-section-heading h2,.home-centered-heading h2,.home-hero__content p,.home-hero__eyebrow{text-shadow:none !important}',
  },
  'no-hero-image': { css: '.home-hero>picture{display:none !important}' },
  'no-content-visibility': { css: '.home-promo,.home-newsletter{content-visibility:visible !important}' },
  'no-box-shadows': { css: '.home-category-card,.home-newsletter,.product-card,.home-arrivals-grid .product-card{box-shadow:none !important}' },
  'no-marquee-layer': { css: '.home-brands div{will-change:auto !important}' },
  'promote-reveals': { css: 'main div[style*="opacity"]{will-change:transform,opacity;backface-visibility:hidden}' },
  'contain-reveals': { css: 'main div[style*="opacity"]{contain:layout paint style}' },
  'no-reveal-animation': { css: 'main div[style*="opacity"]{transition:none !important}' },

  // ---- network / work ablations -------------------------------------------
  'block-supabase': { block: ['**/*.supabase.co/**'] },
  'block-fonts': { block: ['**/fonts.googleapis.com/**', '**/fonts.gstatic.com/**'] },
  'block-images': { block: ['**/images/**'] },
  'slow-network': { block: [], throttleNet: true },
}

const INSTRUMENT = (variantName) => {
  const W = window
  W.__lab = {
    variant: variantName,
    frames: [], frameAt: [], styleWrites: [], animSamples: [],
    longTasks: [], loaf: [], splashGone: null, errors: [], observerOk: {},
  }
  const lab = W.__lab

  try {
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) lab.longTasks.push({ t: Math.round(e.startTime), ms: Math.round(e.duration) })
    }).observe({ entryTypes: ['longtask'] })
    lab.observerOk.longtask = true
  } catch (e) { lab.errors.push('longtask: ' + e.message) }

  try {
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) {
        lab.loaf.push({
          t: Math.round(e.startTime),
          ms: Math.round(e.duration),
          blocking: Math.round(e.blockingDuration || 0),
          renderMs: e.renderStart ? Math.round(e.startTime + e.duration - e.renderStart) : 0,
          styleLayoutMs: e.styleAndLayoutStart ? Math.round(e.startTime + e.duration - e.styleAndLayoutStart) : 0,
          scripts: (e.scripts || []).slice(0, 3).map((s) => ({
            ms: Math.round(s.duration), type: s.invokerType, invoker: s.invoker, file: (s.sourceURL || '').split('/').pop(),
          })),
        })
      }
    }).observe({ type: 'long-animation-frame', buffered: true })
    lab.observerOk.loaf = true
  } catch (e) { lab.errors.push('loaf: ' + e.message) }

  // The document element does not exist yet inside addInitScript, so observers
  // are attached on the first frame that has one.
  let splashWatch = null
  const startObservers = () => {
    if (!document.documentElement) { requestAnimationFrame(startObservers); return }

    try {
      new MutationObserver((records) => {
        for (const r of records) {
          const el = r.target
          const cls = typeof el.className === 'string' ? el.className.trim() : ''
          const short = cls.split(/\s+/).slice(0, 2).join('.')
          lab.styleWrites.push({
            t: Math.round(performance.now()),
            attr: r.attributeName,
            el: `${el.tagName.toLowerCase()}${short ? '.' + short : ''}`,
            val: (el.getAttribute('style') || el.getAttribute('class') || '').slice(0, 140),
          })
        }
      }).observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ['style', 'class'] })
      lab.observerOk.style = true
    } catch (e) { lab.errors.push('style: ' + e.message) }

    const watchSplash = () => {
      if (!document.body) { requestAnimationFrame(watchSplash); return }
      if (splashWatch) return
      splashWatch = new MutationObserver(() => {
        if (!document.querySelector('.melano-home-intro') && lab.splashGone === null) {
          lab.splashGone = Math.round(performance.now())
        }
      })
      splashWatch.observe(document.body, { childList: true, subtree: true })
    }
    watchSplash()
  }
  requestAnimationFrame(startObservers)

  let running = true
  let last = performance.now()
  let animT = -1000
  const tick = (t) => {
    if (!running) return
    lab.frames.push(+(t - last).toFixed(2))
    lab.frameAt.push(Math.round(t))
    last = t
    if (t - animT >= 50) {
      animT = t
      try {
        const anims = document.getAnimations()
        const running2 = anims.filter((a) => a.playState === 'running')
        const revealWriters = running2.filter((a) => {
          const t2 = a.effect && a.effect.target
          return t2 && t2.getAttribute && (t2.getAttribute('style') || '').includes('opacity')
        }).length
        lab.animSamples.push({ t: Math.round(t), n: running2.length, total: anims.length, reveal: revealWriters })
      } catch (e) { /* ignore */ }
    }
    requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
}

function metrics(client) {
  return client.send('Performance.getMetrics').then(({ metrics: m }) => Object.fromEntries(m.map((x) => [x.name, x.value])))
}
function diff(a, b) {
  const o = {}
  for (const k of Object.keys(b)) if (typeof b[k] === 'number' && typeof a[k] === 'number') o[k] = +(b[k] - a[k]).toFixed(4)
  return o
}
function pick(m) {
  const keys = ['TaskDuration', 'ScriptDuration', 'LayoutDuration', 'RecalcStyleDuration', 'LayoutCount', 'RecalcStyleCount', 'Nodes']
  const o = {}
  for (const k of keys) if (k in m) o[k] = +(m[k] * (k.endsWith('Duration') ? 1000 : 1)).toFixed(1)
  return o
}

function frameStats(frames, frameAt, from, to) {
  let f = frames
  if (from !== undefined) {
    const idx = frameAt.map((t, i) => (t >= from && t <= to ? i : -1)).filter((i) => i >= 0)
    f = idx.map((i) => frames[i])
  }
  if (!f.length) return { n: 0 }
  const s = [...f].sort((a, b) => a - b)
  const q = (p) => +s[Math.min(s.length - 1, Math.floor(s.length * p))].toFixed(1)
  const sum = f.reduce((a, b) => a + b, 0)
  return {
    n: f.length,
    fps: +(1000 / (sum / f.length)).toFixed(1),
    p50: q(0.5), p95: q(0.95), p99: q(0.99),
    worst: +Math.max(...f).toFixed(1),
    over50: f.filter((x) => x > 50).length,
    over100: f.filter((x) => x > 100).length,
  }
}

async function measure(variantName, cfg) {
  const { css, block = [], throttleNet = false } = cfg
  const viewport = cfg.viewport || { width: 390, height: 844 }
  const browser = await chromium.launch()
  const context = await browser.newContext({
    viewport,
    deviceScaleFactor: viewport.width > 800 ? 1 : 3,
    isMobile: viewport.width <= 800,
    hasTouch: viewport.width <= 800,
    reducedMotion: cfg.reducedMotion || 'no-preference',
    serviceWorkers: BLOCK_SW ? 'block' : 'allow',
    userAgent: 'Mozilla/5.0 (Linux; Android 12; Pixel 5) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Mobile Safari/537.36',
  })
  const page = await context.newPage()
  const client = await context.newCDPSession(page)
  await client.send('Performance.enable')
  await client.send('Emulation.setCPUThrottlingRate', { rate: cfg.throttle || 4 })
  if (throttleNet) {
    await client.send('Network.enable')
    await client.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 400 * 1024 / 8, uploadThroughput: 200 * 1024 / 8 })
  }
  await page.addInitScript(INSTRUMENT, variantName)
  if (css) {
    await page.addInitScript((rules) => {
      const apply = () => {
        const s = document.createElement('style')
        s.setAttribute('data-lab', '1')
        s.textContent = rules
        ;(document.head || document.documentElement).appendChild(s)
      }
      if (document.head) apply()
      else document.addEventListener('DOMContentLoaded', apply, { once: true })
    }, css)
  }
  for (const pattern of block) await page.route(pattern, (r) => r.abort())

  const m0 = await metrics(client)
  const t0 = Date.now()
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' })
  const dcl = Date.now() - t0
  await page.waitForTimeout(cfg.settleMs || 6500)
  const mEndLoad = await metrics(client)

  const harvest = () => {
    const lab = window.__lab
    const writes = lab.styleWrites.filter((w) => w.attr === 'style')
    const m = new Map()
    for (const w of writes) m.set(w.el, (m.get(w.el) || 0) + 1)
    const bySecond = new Map()
    for (const w of writes) { const k = Math.floor(w.t / 1000); bySecond.set(k, (bySecond.get(k) || 0) + 1) }
    return {
      observerOk: lab.observerOk, errors: lab.errors, splashGoneMs: lab.splashGone,
      frames: lab.frames, frameAt: lab.frameAt,
      styleWrites: writes.length,
      classWrites: lab.styleWrites.length - writes.length,
      topWriters: [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 12),
      writesPerSecond: [...bySecond.entries()].sort((a, b) => a[0] - b[0]),
      longTasks: lab.longTasks, loaf: lab.loaf,
      animSamples: lab.animSamples,
      revealWrites: writes.filter((w) => w.val.includes('opacity')).slice(0, 600).map((w) => [w.t, w.el, w.val.slice(0, 70)]),
    }
  }

  const load = await page.evaluate(harvest)
  const loadMetrics = diff(m0, mEndLoad)

  await page.evaluate(() => {
    const lab = window.__lab
    lab.frames = []; lab.frameAt = []; lab.longTasks = []; lab.loaf = []
    lab.styleWrites = []; lab.animSamples = []
  })
  const ms0 = await metrics(client)
  const startScroll = Date.now()
  if (cfg.scroll !== false) {
    const height = await page.evaluate(() => document.documentElement.scrollHeight)
    for (let y = 0; y <= height; y += 350) { await page.evaluate((yy) => window.scrollTo(0, yy), y); await page.waitForTimeout(70) }
    await page.waitForTimeout(300)
    for (let y = height; y >= 0; y -= 350) { await page.evaluate((yy) => window.scrollTo(0, yy), y); await page.waitForTimeout(70) }
    await page.waitForTimeout(500)
  }
  const scrollMs = Date.now() - startScroll
  const msEnd = await metrics(client)
  const scroll = await page.evaluate(harvest)

  const verify = await page.evaluate(() => {
    const cs = (sel) => { const e = document.querySelector(sel); return e ? getComputedStyle(e) : null }
    return {
      labStyles: document.querySelectorAll('style[data-lab]').length,
      bloom: cs('.home-hero__gold-bloom') ? cs('.home-hero__gold-bloom').animationName : 'absent',
      bloomDisplay: cs('.home-hero__gold-bloom') ? cs('.home-hero__gold-bloom').display : 'absent',
      h1Shadow: cs('.home-hero__content h1') ? cs('.home-hero__content h1').textShadow : 'absent',
      heroPicture: cs('.home-hero>picture') ? cs('.home-hero>picture').display : 'absent',
      promoCV: cs('.home-promo') ? cs('.home-promo').contentVisibility : 'absent',
      marqueeWC: cs('.home-brands div') ? cs('.home-brands div').willChange : 'absent',
    }
  })

  const splash = load.splashGoneMs
  const entranceWindow = splash ? frameStats(load.frames, load.frameAt, splash - 300, splash + 2200) : null

  await context.close()
  await browser.close()

  return {
    variant: variantName,
    dclMs: dcl,
    splashGoneMs: splash,
    load: {
      window: 'goto -> domcontentloaded + ' + (cfg.settleMs || 6500) + 'ms',
      all: frameStats(load.frames, load.frameAt),
      entrance: entranceWindow,
      styleWrites: load.styleWrites,
      classWrites: load.classWrites,
      writesPerSecond: load.writesPerSecond,
      topWriters: load.topWriters,
      longTasks: load.longTasks.length,
      longTaskMs: load.longTasks.reduce((a, b) => a + b.ms, 0),
      worstLongTasks: load.longTasks.slice().sort((a, b) => b.ms - a.ms).slice(0, 6),
      loaf: load.loaf.slice().sort((a, b) => b.ms - a.ms).slice(0, 8),
      maxAnimations: load.animSamples.reduce((a, b) => Math.max(a, b.n || 0), 0),
      maxRevealAnims: load.animSamples.reduce((a, b) => Math.max(a, b.reveal || 0), 0),
      animSamples: load.animSamples.map((s) => [s.t, s.n, s.reveal]),
      slowFrames: load.frames.map((d, i) => [load.frameAt[i], d]).filter((x) => x[1] > 50).slice(0, 50),
      revealWrites: load.revealWrites,
      observerOk: load.observerOk,
      errors: load.errors,
      metrics: pick(loadMetrics),
    },
    scroll: {
      durationMs: scrollMs,
      frames: frameStats(scroll.frames, scroll.frameAt),
      styleWrites: scroll.styleWrites,
      topWriters: scroll.topWriters,
      longTasks: scroll.longTasks.length,
      longTaskMs: scroll.longTasks.reduce((a, b) => a + b.ms, 0),
      worstLongTasks: scroll.longTasks.slice().sort((a, b) => b.ms - a.ms).slice(0, 6),
      maxAnimations: scroll.animSamples.reduce((a, b) => Math.max(a, b.n || 0), 0),
      slowFrames: scroll.frames.map((d, i) => [scroll.frameAt[i], d]).filter((x) => x[1] > 60).slice(0, 40),
      metrics: pick(diff(ms0, msEnd)),
    },
    verify,
  }
}

const requested = process.argv.slice(2)
const names = requested.length ? requested : Object.keys(VARIANTS)
const results = fs.existsSync(path.join(OUT, 'lab-v2.json'))
  ? JSON.parse(fs.readFileSync(path.join(OUT, 'lab-v2.json'), 'utf8'))
  : {}

for (let rep = 1; rep <= REPS; rep++) {
  for (const name of names) {
    if (!(name in VARIANTS)) { console.error('unknown variant', name); continue }
    process.stdout.write(`rep${rep} ${name} ... `)
    try {
      const r = await measure(name, VARIANTS[name])
      const e = r.load.entrance || r.load.all
      console.log(`ok fps=${e.fps} p95=${e.p95} >50=${e.over50} >100=${e.over100} LT=${r.load.longTasks}(${r.load.longTaskMs}ms) writes=${r.load.styleWrites} maxAnim=${r.load.maxAnimations} splash=${r.splashGoneMs}`)
      results[`${name}#${rep}`] = r
    } catch (err) {
      console.log('FAILED', err.message)
      results[`${name}#${rep}`] = { variant: name, error: String(err.message) }
    }
    fs.writeFileSync(path.join(OUT, 'lab-v2.json'), JSON.stringify(results, null, 2))
  }
}
console.log('\nwrote', path.join(OUT, 'lab-v2.json'))

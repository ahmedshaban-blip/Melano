/* Interleaved A/B harness for the Home page reveal entrances.
 *
 * Every variant runs the SAME synthetic scroll (which is what triggers the
 * scroll-reveals), and the numbers compared are Chrome's own main-thread
 * metrics (Layout / RecalcStyle / Script / Task) plus rAF frame deltas.
 * Reps are interleaved (A,B,C,A,B,C) so machine drift hits every arm equally.
 *
 * Also reads the compositor layer tree, so "this element is not composited"
 * is a measurement rather than an inference.
 *
 * Usage: LAB_URL=http://127.0.0.1:4174 REPS=3 node perf-lab/ab-lab.mjs
 */
import { chromium } from 'playwright'
import fs from 'node:fs'
import path from 'node:path'

const BASE = process.env.LAB_URL || 'http://127.0.0.1:4174'
const OUT = path.resolve('perf-lab/out')
const REPS = Number(process.env.REPS || 3)
const THROTTLE = Number(process.env.LAB_THROTTLE || 4)
fs.mkdirSync(OUT, { recursive: true })

const VARIANTS = {
  baseline: '',

  // mechanism: give every reveal wrapper its own compositor layer
  'will-change-transform': 'main div[style*="opacity"],main section[style*="opacity"]{will-change:transform;transform:translateZ(0)}',

  // mechanism: shrink the invalidation rectangle of the moving wrappers
  'contain-paint': 'main div[style*="opacity"],main section[style*="opacity"]{contain:paint}',

  // paint cost inside/around the moving elements
  'no-text-shadow': '.home-hero__content h1,.home-section-heading h2,.home-centered-heading h2,.home-hero__content p,.home-hero__eyebrow,.home-hero__cta{text-shadow:none !important}',
  'no-box-shadow': '.home-category-card,.home-newsletter,.product-card,.home-promo__content,.home-arrivals-grid .product-card{box-shadow:none !important}',
  'no-decor': '.home-hero__gold-bloom{display:none !important}.home-hero__overlay{display:none !important}',
  'no-hero-image': '.home-hero>picture{display:none !important}',
  'no-cv': '.home-promo,.home-newsletter{content-visibility:visible !important}',

  // stop the marquee (the one permanent will-change layer + per-frame writes)
  'no-marquee': '.home-brands{display:none !important}',

  // no entrance animations at all: the floor this page can reach
  'no-reveal-anims': 'main div[style*="opacity"],main section[style*="opacity"]{transition:none !important;animation:none !important}',

  // control: a page with no scroll-reveals, same scroll pattern
  'control-collection': { url: '/collection', css: '' },
  'control-collection-noimages': { url: '/collection', css: 'img{visibility:hidden !important}' },
}

const INSTRUMENT = () => {
  const lab = { frames: [], frameAt: [], writes: 0, splashGone: null, animates: 0 }
  window.__lab = lab
  const attach = () => {
    if (!document.documentElement) return requestAnimationFrame(attach)
    new MutationObserver((recs) => { lab.writes += recs.length }).observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ['style'] })
    const w = () => {
      if (!document.body) return requestAnimationFrame(w)
      new MutationObserver(() => { if (!document.querySelector('.melano-home-intro') && lab.splashGone === null) lab.splashGone = Math.round(performance.now()) }).observe(document.body, { childList: true, subtree: true })
    }
    w()
  }
  requestAnimationFrame(attach)
  try {
    const o = Element.prototype.animate
    Element.prototype.animate = function (...a) { lab.animates++; return o.apply(this, a) }
  } catch { /* ignore */ }
  let last = performance.now()
  const tick = (t) => { lab.frames.push(+(t - last).toFixed(2)); lab.frameAt.push(Math.round(t)); last = t; requestAnimationFrame(tick) }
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
const ms = (v) => (typeof v === 'number' ? +(v * 1000).toFixed(1) : v)

async function run(name, cfg, rep) {
  const { css = '', url = '/' } = typeof cfg === 'string' ? { css: cfg } : cfg
  const browser = await chromium.launch()
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true,
    serviceWorkers: 'block',
    userAgent: 'Mozilla/5.0 (Linux; Android 12; Pixel 5) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Mobile Safari/537.36',
  })
  const page = await context.newPage()
  const client = await context.newCDPSession(page)
  await client.send('Performance.enable')
  await client.send('Emulation.setCPUThrottlingRate', { rate: THROTTLE })
  await page.addInitScript(INSTRUMENT)
  if (css) {
    await page.addInitScript((rules) => {
      const apply = () => {
        const s = document.createElement('style')
        s.dataset.lab = '1'
        s.textContent = rules
        ;(document.head || document.documentElement).appendChild(s)
      }
      if (document.head) apply()
      else document.addEventListener('DOMContentLoaded', apply, { once: true })
    }, css)
  }

  await page.goto(BASE + url, { waitUntil: 'domcontentloaded' })
  await page.waitForTimeout(7000)

  // ---- layer tree: is the reveal wrapper composited? ----
  let layerInfo = null
  try {
    const layers = await client.send('LayerTree.enable')
      .then(() => new Promise((res) => {
        const onLayer = (e) => { }
        let count = 0
        const t = setTimeout(() => res(count), 1500)
        client.on('LayerTree.layerTreeDidChange', (e) => { count = (e.layers || []).length })
        client.send('LayerTree.disable').catch(() => { })
        res(count)
      })).catch(() => null)
    layerInfo = { totalLayers: layers }
  } catch { /* ignore */ }

  // ---- identical scroll for every variant ----
  await page.evaluate(() => { window.__lab.frames = []; window.__lab.frameAt = []; window.__lab.writes = 0; window.__lab.animates = 0 })
  const m0 = await metrics(client)
  const t0 = Date.now()
  const h = await page.evaluate(() => document.documentElement.scrollHeight)
  for (let y = 0; y <= h; y += 350) { await page.evaluate((yy) => window.scrollTo(0, yy), y); await page.waitForTimeout(70) }
  await page.waitForTimeout(300)
  for (let y = h; y >= 0; y -= 350) { await page.evaluate((yy) => window.scrollTo(0, yy), y); await page.waitForTimeout(70) }
  await page.waitForTimeout(600)
  const scrollMs = Date.now() - t0
  const m1 = await metrics(client)
  const d = diff(m0, m1)
  const lab = await page.evaluate(() => ({ frames: window.__lab.frames, frameAt: window.__lab.frameAt, writes: window.__lab.writes, animates: window.__lab.animates, splashGone: window.__lab.splashGone }))

  const f = lab.frames
  const s = [...f].sort((a, b) => a - b)
  const q = (p) => (s.length ? +s[Math.min(s.length - 1, Math.floor(s.length * p))].toFixed(1) : 0)
  const view = await page.evaluate(() => ({
    labStyles: document.querySelectorAll('style[data-lab]').length,
    reveals: document.querySelectorAll('main div[style*="opacity"], main section[style*="opacity"]').length,
    wc: (() => { const e = document.querySelector('main div[style*="opacity"]'); return e ? getComputedStyle(e).willChange : 'absent' })(),
  }))

  await context.close()
  await browser.close()

  return {
    variant: name, rep, url, css, scrollMs,
    frames: { n: f.length, fps: f.length ? +(1000 / (f.reduce((a, b) => a + b, 0) / f.length)).toFixed(1) : 0, p50: q(0.5), p95: q(0.95), p99: q(0.99), worst: s.length ? Math.max(...f) : 0, over33: f.filter((x) => x > 33).length, over50: f.filter((x) => x > 50).length, over100: f.filter((x) => x > 100).length },
    main: {
      taskMs: ms(d.TaskDuration), scriptMs: ms(d.ScriptDuration), styleMs: ms(d.RecalcStyleDuration), layoutMs: ms(d.LayoutDuration),
      recalcStyleCount: d.RecalcStyleCount, layoutCount: d.LayoutCount,
      scriptPct: d.TaskDuration ? +(d.ScriptDuration / d.TaskDuration * 100).toFixed(1) : 0,
      layoutPct: d.TaskDuration ? +(d.LayoutDuration / d.TaskDuration * 100).toFixed(1) : 0,
      stylePct: d.TaskDuration ? +(d.RecalcStyleDuration / d.TaskDuration * 100).toFixed(1) : 0,
    },
    writes: lab.writes, waapiStarts: lab.animates, view, layerInfo,
  }
}

const names = (process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(VARIANTS))
const results = {}
for (let rep = 1; rep <= REPS; rep++) {
  for (const name of names) {
    if (!(name in VARIANTS)) { console.error('unknown', name); continue }
    process.stdout.write(`rep${rep} ${name.padEnd(26)} ... `)
    try {
      const r = await run(name, VARIANTS[name], rep)
      results[`${name}#${rep}`] = r
      console.log(`fps=${String(r.frames.fps).padStart(5)} p95=${String(r.frames.p95).padStart(6)} >50=${String(r.frames.over50).padStart(2)} | task=${String(r.main.taskMs).padStart(7)}ms script=${String(r.main.scriptMs).padStart(7)} style=${String(r.main.styleMs).padStart(7)} layout=${String(r.main.layoutMs).padStart(7)} | writes=${String(r.writes).padStart(5)} waapi=${String(r.waapiStarts).padStart(3)} reveals=${r.view.reveals}`)
    } catch (e) {
      console.log('FAILED', e.message)
      results[`${name}#${rep}`] = { variant: name, rep, error: e.message }
    }
    fs.writeFileSync(path.join(OUT, 'ab-lab.json'), JSON.stringify(results, null, 2))
  }
}

// ---- aggregate ----
const agg = {}
for (const [k, v] of Object.entries(results)) {
  if (v.error) continue
  const n = v.variant
  if (!agg[n]) agg[n] = { reps: 0, fps: [], p95: [], over50: [], task: [], script: [], style: [], layout: [], writes: [], waapi: [], reveals: null, wc: null }
  const a = agg[n]
  a.reps++
  a.fps.push(v.frames.fps); a.p95.push(v.frames.p95); a.over50.push(v.frames.over50)
  a.task.push(v.main.taskMs); a.script.push(v.main.scriptMs); a.style.push(v.main.styleMs); a.layout.push(v.main.layoutMs)
  a.writes.push(v.writes); a.waapi.push(v.waapiStarts)
  a.reveals = v.view.reveals; a.wc = v.view.wc
}
const med = (arr) => { const s = [...arr].sort((a, b) => a - b); return s.length ? s[Math.floor(s.length / 2)] : 0 }
console.log('\n================ MEDIANS ================')
console.log('variant'.padEnd(26), 'reps', 'fps'.padStart(6), 'p95'.padStart(6), '>50'.padStart(4), 'taskMs'.padStart(8), 'script'.padStart(8), 'style'.padStart(8), 'layout'.padStart(8), 'writes'.padStart(7), 'waapi'.padStart(6))
const summary = {}
for (const [n, a] of Object.entries(agg)) {
  const base = agg.baseline
  summary[n] = {
    reps: a.reps, fps: med(a.fps), p95: med(a.p95), over50: med(a.over50),
    taskMs: med(a.task), scriptMs: med(a.script), styleMs: med(a.style), layoutMs: med(a.layout),
    revealWrites: med(a.writes), waapi: med(a.waapi), reveals: a.reveals, willChange: a.wc,
    deltaVsBaseline: base && n !== 'baseline' ? {
      fps: +(med(a.fps) - med(base.fps)).toFixed(1),
      taskMs: +(med(a.task) - med(base.task)).toFixed(1),
      scriptMs: +(med(a.script) - med(base.script)).toFixed(1),
      styleMs: +(med(a.style) - med(base.style)).toFixed(1),
      layoutMs: +(med(a.layout) - med(base.layout)).toFixed(1),
      revealWrites: med(a.writes) - med(base.writes),
    } : null,
  }
  const s2 = summary[n]
  console.log(n.padEnd(26), String(a.reps).padStart(4), String(s2.fps).padStart(6), String(s2.p95).padStart(6), String(s2.over50).padStart(4), String(s2.taskMs).padStart(8), String(s2.scriptMs).padStart(8), String(s2.styleMs).padStart(8), String(s2.layoutMs).padStart(8), String(s2.revealWrites).padStart(7), String(s2.waapi).padStart(6))
}
fs.writeFileSync(path.join(OUT, 'ab-summary.json'), JSON.stringify(summary, null, 2))
console.log('\nwrote', path.join(OUT, 'ab-summary.json'))

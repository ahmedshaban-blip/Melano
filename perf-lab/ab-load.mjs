/* Load-phase A/B for the Home page.
 *
 * The scroll-reveal phase measured healthy; the stalls sit in the first few
 * seconds. This harness measures that window specifically, with the metrics the
 * user actually feels:
 *
 *   splashHeldMs   how long the intro splash stays on screen after its own
 *                  500ms timer should have released it (=> main-thread freeze)
 *   entranceMs     from splash gone to the last hero animation write
 *   worst stall    longest gap between animation frames in that window
 *   paint/raster   Chrome's own paint + raster time
 *
 * Variants isolate: React/data work, image decode+raster, font swap, the PWA
 * banner's infinite paint animations, and the entrance animations themselves.
 *
 * Usage: LAB_URL=http://127.0.0.1:4174 REPS=3 node perf-lab/ab-load.mjs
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
  baseline: {},

  // The PWA banner's roseGlow animates box-shadow and its shimmer animates
  // background-position, both infinite, on a fixed overlay - paint every frame.
  'no-pwa-banner': { css: '.pwa-install-banner{display:none !important}' },
  'pwa-banner-static': { css: '.pwa-install-banner,.pwa-install-banner *{animation:none !important}' },

  // The entrance animations themselves.
  'no-entrance-anims': { css: 'main [style*="opacity"]{transition:none !important}' },

  // Mount-time work sources.
  'block-supabase': { block: ['**/*.supabase.co/**'] },
  'block-images': { block: ['**/images/**'] },
  'block-fonts': { block: ['**/fonts.googleapis.com/**', '**/fonts.gstatic.com/**'] },
  'block-supabase+images': { block: ['**/*.supabase.co/**', '**/images/**'] },
  'block-all-net': { block: ['**/*.supabase.co/**', '**/images/**', '**/fonts.googleapis.com/**', '**/fonts.gstatic.com/**'] },

  // Decorative full-viewport paint layers.
  'no-hero-image': { css: '.home-hero>picture{display:none !important}' },
  'no-decor': { css: '.home-hero__gold-bloom{display:none !important}.home-hero__overlay{display:none !important}' },
  'no-shadows': { css: '*{text-shadow:none !important}' },
  'no-cv': { css: '.home-promo,.home-newsletter{content-visibility:visible !important}' },

  // Sanity floor: nothing animated, nothing fetched.
  'floor': { css: '*{animation:none !important;transition:none !important}.pwa-install-banner{display:none !important}', block: ['**/*.supabase.co/**', '**/images/**'] },
}

const INSTRUMENT = () => {
  const lab = { frames: [], frameAt: [], splashGone: null, entranceLastWrite: null, heroWrites: 0, animates: 0, marks: [] }
  window.__lab = lab
  const t0 = performance.now()

  const attach = () => {
    if (!document.documentElement) return requestAnimationFrame(attach)
    new MutationObserver((recs) => {
      for (const r of recs) {
        const el = r.target
        const t = Math.round(performance.now() - t0)
        const s = el.getAttribute('style') || ''
        if (el.closest && el.closest('.home-hero') && s) { lab.heroWrites++; lab.entranceLastWrite = t }
        if (s.includes('opacity') && lab.firstRevealWrite == null) { lab.firstRevealWrite = t; lab.marks.push({ t, what: 'first-reveal-write' }) }
      }
    }).observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ['style'] })

    const w = () => {
      if (!document.body) return requestAnimationFrame(w)
      new MutationObserver(() => {
        if (!document.querySelector('.melano-home-intro') && lab.splashGone === null) {
          lab.splashGone = Math.round(performance.now() - t0)
          lab.marks.push({ t: lab.splashGone, what: 'splash-gone' })
        }
      }).observe(document.body, { childList: true, subtree: true })
      // first frame in which the page behind the splash has real content
      const check = () => {
        if (document.querySelector('.home-hero__content h1') && lab.h1At == null) lab.h1At = Math.round(performance.now() - t0)
        if (lab.h1At == null) requestAnimationFrame(check)
      }
      requestAnimationFrame(check)
    }
    w()
  }
  requestAnimationFrame(attach)
  try { const o = Element.prototype.animate; Element.prototype.animate = function (...a) { lab.animates++; return o.apply(this, a) } } catch { /* ignore */ }
  let last = performance.now()
  const tick = (t) => { lab.frames.push(+(t - last).toFixed(2)); lab.frameAt.push(Math.round(t - t0)); last = t; requestAnimationFrame(tick) }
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
  const { css = '', block = [] } = cfg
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
      const apply = () => { const s = document.createElement('style'); s.dataset.lab = '1'; s.textContent = rules; (document.head || document.documentElement).appendChild(s) }
      if (document.head) apply(); else document.addEventListener('DOMContentLoaded', apply, { once: true })
    }, css)
  }
  for (const p of block) await page.route(p, (r) => r.abort())

  const m0 = await metrics(client)
  const t0 = Date.now()
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' })
  const dcl = Date.now() - t0
  // Observe the whole load window, no scrolling at all.
  await page.waitForTimeout(9000)
  const m1 = await metrics(client)
  const d = diff(m0, m1)
  const lab = await page.evaluate(() => ({ frames: window.__lab.frames, frameAt: window.__lab.frameAt, splashGone: window.__lab.splashGone, h1At: window.__lab.h1At, heroWrites: window.__lab.heroWrites, entranceLastWrite: window.__lab.entranceLastWrite, animates: window.__lab.animates, firstRevealWrite: window.__lab.firstRevealWrite, marks: window.__lab.marks }))

  // window between the splash lifting and the hero entrance finishing
  const from = Math.max(0, (lab.splashGone || 0) - 600)
  const to = (lab.entranceLastWrite || lab.splashGone || 0) + 800
  const idx = lab.frameAt.map((t, i) => (t >= from && t <= to ? i : -1)).filter((i) => i >= 0)
  const win = idx.map((i) => lab.frames[i])
  const all = lab.frames
  const s = [...all].sort((a, b) => a - b)
  const q = (arr, p) => (arr.length ? +[...arr].sort((a, b) => a - b)[Math.min(arr.length - 1, Math.floor(arr.length * p))].toFixed(1) : 0)

  const passes = await page.evaluate(() => {
    const cs = (sel) => { const e = document.querySelector(sel); return e ? getComputedStyle(e) : null }
    return {
      labStyles: document.querySelectorAll('style[data-lab]').length,
      bannerDisplay: cs('.pwa-install-banner') ? cs('.pwa-install-banner').display : 'absent',
      bannerVisibleClass: !!document.querySelector('.pwa-install-banner.pwa-visible'),
      bloom: cs('.home-hero__gold-bloom') ? cs('.home-hero__gold-bloom').animationName : 'absent',
      products: document.querySelectorAll('.product-card').length,
      images: document.querySelectorAll('img').length,
      loadedImages: [...document.querySelectorAll('img')].filter((i) => i.complete && i.naturalWidth > 0).length,
    }
  })

  await context.close()
  await browser.close()

  return {
    variant: name, rep, dclMs: dcl,
    splashHeldMs: lab.splashGone, h1AtMs: lab.h1At, entranceEndMs: lab.entranceLastWrite,
    freezeBeforeEntranceMs: lab.splashGone != null && lab.h1At != null ? lab.splashGone - lab.h1At : null,
    frames: { n: all.length, p50: q(all, 0.5), p95: q(all, 0.95), worst: all.length ? Math.max(...all) : 0, over33: all.filter((x) => x > 33).length, over50: all.filter((x) => x > 50).length, over100: all.filter((x) => x > 100).length, over500: all.filter((x) => x > 500).length },
    entranceWindow: { n: win.length, p95: q(win, 0.95), worst: win.length ? Math.max(...win) : 0, over50: win.filter((x) => x > 50).length },
    main: { taskMs: ms(d.TaskDuration), scriptMs: ms(d.ScriptDuration), styleMs: ms(d.RecalcStyleDuration), layoutMs: ms(d.LayoutDuration), recalcStyleCount: d.RecalcStyleCount, layoutCount: d.LayoutCount, nodes: d.Nodes },
    heroWrites: lab.heroWrites, waapiStarts: lab.animates, firstRevealWrite: lab.firstRevealWrite,
    slowFrames: all.map((x, i) => [lab.frameAt[i], x]).filter((x) => x[1] > 50).slice(0, 25),
    passes,
  }
}

const names = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(VARIANTS)
const results = fs.existsSync(path.join(OUT, 'ab-load.json')) ? JSON.parse(fs.readFileSync(path.join(OUT, 'ab-load.json'), 'utf8')) : {}
for (let rep = 1; rep <= REPS; rep++) {
  for (const name of names) {
    if (!(name in VARIANTS)) { console.error('unknown', name); continue }
    process.stdout.write(`rep${rep} ${name.padEnd(24)} ... `)
    try {
      const r = await run(name, VARIANTS[name], rep)
      results[`${name}#${rep}`] = r
      console.log(`splashHeld=${String(r.splashHeldMs).padStart(5)}ms entranceEnd=${String(r.entranceEndMs).padStart(5)}ms worstFrame=${String(r.frames.worst).padStart(7)}ms >50=${String(r.frames.over50).padStart(2)} >100=${String(r.frames.over100).padStart(2)} | task=${String(r.main.taskMs).padStart(7)} script=${String(r.main.scriptMs).padStart(7)} style=${String(r.main.styleMs).padStart(7)} layout=${String(r.main.layoutMs).padStart(7)} | heroes=${r.heroWrites} prods=${r.passes.products}`)
    } catch (e) {
      console.log('FAILED', e.message)
      results[`${name}#${rep}`] = { variant: name, rep, error: e.message }
    }
    fs.writeFileSync(path.join(OUT, 'ab-load.json'), JSON.stringify(results, null, 2))
  }
}

const agg = {}
const keys = ['splashHeldMs', 'h1AtMs', 'entranceEndMs', 'heroWrites', 'waapiStarts']
const mainKeys = ['taskMs', 'scriptMs', 'styleMs', 'layoutMs', 'recalcStyleCount', 'layoutCount', 'nodes']
const frameKeys = ['worst', 'over50', 'over100', 'over500', 'p95']
for (const v of Object.values(results)) {
  if (v.error) continue
  const a = agg[v.variant] || (agg[v.variant] = { reps: 0 })
  a.reps++
  for (const k of keys) (a[k] = a[k] || []).push(v[k])
  for (const k of mainKeys) (a[k] = a[k] || []).push(v.main[k])
  for (const k of frameKeys) (a[k] = a[k] || []).push(v.frames[k])
}
const med = (arr) => { const s = arr.filter((x) => typeof x === 'number').sort((x, y) => x - y); return s.length ? +(s[Math.floor(s.length / 2)]).toFixed(1) : null }
console.log('\n================ MEDIANS ================')
console.log('variant'.padEnd(24), 'reps', 'splashHeld'.padStart(10), 'entEnd'.padStart(7), 'worst'.padStart(8), '>50'.padStart(4), '>100'.padStart(5), 'task'.padStart(8), 'script'.padStart(8), 'style'.padStart(8), 'layout'.padStart(8), 'waapi'.padStart(6))
const summary = {}
for (const [n, a] of Object.entries(agg)) {
  summary[n] = { reps: a.reps, splashHeldMs: med(a.splashHeldMs), h1AtMs: med(a.h1AtMs), entranceEndMs: med(a.entranceEndMs), worstFrameMs: med(a.worst), over50: med(a.over50), over100: med(a.over100), over500: med(a.over500), p95: med(a.p95), taskMs: med(a.taskMs), scriptMs: med(a.scriptMs), styleMs: med(a.styleMs), layoutMs: med(a.layoutMs), recalcStyleCount: med(a.recalcStyleCount), layoutCount: med(a.layoutCount), nodes: med(a.nodes), heroWrites: med(a.heroWrites), waapiStarts: med(a.waapiStarts) }
  const s2 = summary[n]
  console.log(n.padEnd(24), String(a.reps).padStart(4), String(s2.splashHeldMs).padStart(10), String(s2.entranceEndMs).padStart(7), String(s2.worstFrameMs).padStart(8), String(s2.over50).padStart(4), String(s2.over100).padStart(5), String(s2.taskMs).padStart(8), String(s2.scriptMs).padStart(8), String(s2.styleMs).padStart(8), String(s2.layoutMs).padStart(8), String(s2.waapiStarts).padStart(6))
}
fs.writeFileSync(path.join(OUT, 'ab-load-summary.json'), JSON.stringify(summary, null, 2))
console.log('\nwrote', path.join(OUT, 'ab-load-summary.json'))

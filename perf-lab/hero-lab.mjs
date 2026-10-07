/* Hero-entrance lab: what the user actually sees when Home starts.
 *
 * Measures, on the production build at CPU 4x, in one artifact:
 *   - the splash timeline and when the page behind it first paints
 *   - the exact inline-style writes of the hero <h1>, <p> and CTA, with times
 *   - the rAF frame timeline across that window
 *   - how many frames the hero's 0.72s slide actually received, and how long it
 *     took in wall-clock time
 *   - a long-task list with the gaps
 *
 * Usage: LAB_URL=http://127.0.0.1:4174 node perf-lab/hero-lab.mjs [cpu] [label]
 */
import { chromium } from 'playwright'
import fs from 'node:fs'
import path from 'node:path'

const BASE = process.env.LAB_URL || 'http://127.0.0.1:4174'
const OUT = path.resolve('perf-lab/out')
fs.mkdirSync(OUT, { recursive: true })
const THROTTLE = Number(process.argv[2] || process.env.LAB_THROTTLE || 4)
const LABEL = process.argv[3] || `cpu${THROTTLE}x`
const REPS = Number(process.env.REPS || 3)

const INSTRUMENT = () => {
  const lab = { writes: [], frames: [], frameAt: [], longTasks: [], splash: [], heroPresentAt: null, gateOpenAt: null }
  window.__lab = lab
  const t0 = performance.now()

  try {
    new PerformanceObserver((l) => { for (const e of l.getEntries()) lab.longTasks.push({ t: Math.round(e.startTime), ms: Math.round(e.duration) }) }).observe({ entryTypes: ['longtask'] })
  } catch { /* ignore */ }

  const attach = () => {
    if (!document.documentElement) return requestAnimationFrame(attach)
    new MutationObserver((records) => {
      for (const r of records) {
        const el = r.target
        const style = el.getAttribute('style') || ''
        const hero = el.closest ? el.closest('.home-hero') : null
        const insideIntro = el.closest ? el.closest('.melano-home-intro') : null
        let which = null
        if (hero && el.tagName === 'H1') which = 'h1'
        else if (hero && el.tagName === 'P') which = 'p'
        else if (hero && el.classList && el.classList.contains('home-hero__cta')) which = 'cta'
        if (which) lab.writes.push({ t: +(performance.now() - t0).toFixed(1), which, style: style.slice(0, 80) })
        else if (insideIntro) lab.writes.push({ t: +(performance.now() - t0).toFixed(1), which: 'intro', style: style.slice(0, 60) })

        // the splashes' own frame: 0 while the splash is mounted
        const intro = document.querySelector('.melano-home-intro')
        const last = lab.splash[lab.splash.length - 1]
        const state = intro ? 1 : 0
        if (!last || last[1] !== state) lab.splash.push([+(performance.now() - t0).toFixed(0), state, style.slice(0, 40)])
        if (!intro && lab.gateHint === undefined) lab.gateHint = +(performance.now() - t0).toFixed(0)
      }
    }).observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ['style'] })

    const watch = () => {
      if (!document.body) return requestAnimationFrame(watch)
      new MutationObserver(() => {
        if (document.querySelector('.home-hero__content h1') && lab.heroPresentAt === null) lab.heroPresentAt = +(performance.now() - t0).toFixed(0)
        if (!document.querySelector('.melano-home-intro') && lab.splashGoneAt === undefined) lab.splashGoneAt = +(performance.now() - t0).toFixed(0)
      }).observe(document.body, { childList: true, subtree: true })
    }
    watch()
  }
  requestAnimationFrame(attach)

  let last = performance.now()
  const tick = (t) => {
    lab.frames.push(+(t - last).toFixed(2)); lab.frameAt.push(+(t - t0).toFixed(1)); last = t
    requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
}

async function run(rep) {
  const browser = await chromium.launch()
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true,
    serviceWorkers: 'block',
    userAgent: 'Mozilla/5.0 (Linux; Android 12; Pixel 5) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Mobile Safari/537.36',
  })
  const page = await context.newPage()
  const client = await context.newCDPSession(page)
  await client.send('Emulation.setCPUThrottlingRate', { rate: THROTTLE })
  await client.send('Performance.enable')
  await page.addInitScript(INSTRUMENT)
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' })
  await page.waitForTimeout(9000)
  const lab = await page.evaluate(() => ({
    writes: window.__lab.writes, frames: window.__lab.frames, frameAt: window.__lab.frameAt,
    longTasks: window.__lab.longTasks, splash: window.__lab.splash,
    heroPresentAt: window.__lab.heroPresentAt, splashGoneAt: window.__lab.splashGoneAt,
  }))
  const render = await page.evaluate(() => {
    const cs = (s) => { const e = document.querySelector(s); return e ? { transform: getComputedStyle(e).transform, opacity: getComputedStyle(e).opacity } : null }
    return {
      h1: cs('.home-hero__content h1'), p: cs('.home-hero__content p'), cta: cs('.home-hero__cta'),
      threads: { node: document.querySelectorAll('*').length },
      gate: (() => { const m = document.querySelector('main.app-route-transition'); return m ? getComputedStyle(m).opacity : null })(),
    }
  })
  await context.close()
  await browser.close()

  // ---- analysis ----
  const byWhich = {}
  for (const w of lab.writes) {
    const b = byWhich[w.which] || (byWhich[w.which] = [])
    b.push(w)
  }
  const slide = {}
  for (const [which, arr] of Object.entries(byWhich)) {
    if (!arr.length) continue
    const first = arr[0]; const last = arr[arr.length - 1]
    const frames = lab.frameAt.map((t, i) => ({ t, ms: lab.frames[i] })).filter((f) => f.t >= first.t && f.t <= last.t)
    const xs = arr.map((w) => { const m = /translateX\(([-0-9.]+)px\)/.exec(w.style); return m ? Math.abs(parseFloat(m[1])) : null }).filter((x) => x !== null)
    slide[which] = {
      writes: arr.length,
      startMs: +first.t.toFixed(0),
      endMs: +last.t.toFixed(0),
      durationMs: +(last.t - first.t).toFixed(0),
      framesDuringSlide: frames.length,
      effectiveFps: frames.length && last.t - first.t > 0 ? +((frames.length / ((last.t - first.t) / 1000))).toFixed(1) : 0,
      worstFrameDuringSlide: frames.length ? +Math.max(...frames.map((f) => f.ms)).toFixed(1) : 0,
      maxTravelPx: xs.length ? +Math.max(...xs).toFixed(1) : null,
      /* the authored duration is 0.72s; anything above that is starvation */
      inflationFactor: +(((last.t - first.t) / 720)).toFixed(2),
      timeline: arr.slice(0, 30).map((w) => [w.t, w.style]),
    }
  }

  // the gap the hero slide had to sit through, and what filled it
  const heroStart = slide.h1 ? slide.h1.startMs : lab.heroPresentAt
  const busyInWindow = lab.longTasks.filter((t) => t.t >= heroStart - 400 && t.t <= heroStart + 2500)

  return {
    rep, throttle: THROTTLE,
    heroPresentAt: lab.heroPresentAt,
    splashGoneAt: lab.splashGoneAt,
    splashTimeline: lab.splash.slice(0, 20),
    heroSlide: slide,
    framesInWindow: (() => {
      const from = heroStart - 500
      const to = (slide.cta ? slide.cta.endMs : heroStart + 3000)
      const f = lab.frameAt.map((t, i) => ({ t, ms: lab.frames[i] })).filter((x) => x.t >= from && x.t <= to)
      return { n: f.length, from, to, worst: f.length ? +Math.max(...f.map((x) => x.ms)).toFixed(1) : 0, over50: f.filter((x) => x.ms > 50).length, over100: f.filter((x) => x.ms > 100).length }
    })(),
    longTasksInWindow: busyInWindow,
    totalLongTaskMsInWindow: busyInWindow.reduce((a, b) => a + b.ms, 0),
    longTasksTotal: lab.longTasks.length,
    longTaskMsTotal: lab.longTasks.reduce((a, b) => a + b.ms, 0),
    finalComputed: render,
    writesByKind: Object.fromEntries(Object.entries(byWhich).map(([k, v]) => [k, v.length])),
  }
}

const out = {}
for (let rep = 1; rep <= REPS; rep++) {
  const r = await run(rep)
  out[rep] = r
  console.log(`\n==== hero entrance, prod, cpu ${THROTTLE}x, rep ${rep} ====`)
  console.log(`  splash mounted->gone at ${r.splashGoneAt}ms | hero present at ${r.heroPresentAt}ms`)
  console.log(`  writes: ${JSON.stringify(r.writesByKind)}`)
  for (const [which, s] of Object.entries(r.heroSlide)) {
    console.log(`  ${which.padEnd(6)} authored 0.72s -> ${String(s.durationMs).padStart(6)}ms wall clock (x${s.inflationFactor}) | ${String(s.writes).padStart(3)} style writes in ${String(s.framesDuringSlide).padStart(3)} frames = ${String(s.effectiveFps).padStart(5)}fps | worst frame ${s.worstFrameDuringSlide}ms | travel ${s.maxTravelPx}px`)
  }
  console.log(`  window around the slide: ${JSON.stringify(r.framesInWindow)}`)
  console.log(`  long tasks in window: ${r.longTasksInWindow.length} = ${r.totalLongTaskMsInWindow}ms -> ${JSON.stringify(r.longTasksInWindow.slice(0, 8))}`)
}

const med = (arr) => { const s = arr.map((x) => x).filter((x) => typeof x === 'number').sort((a, b) => a - b); return s.length ? s[Math.floor(s.length / 2)] : null }
const summary = {}
for (const which of ['h1', 'p', 'cta']) {
  const ds = Object.values(out).map((r) => r.heroSlide[which]?.durationMs).filter((x) => typeof x === 'number')
  const ef = Object.values(out).map((r) => r.heroSlide[which]?.effectiveFps).filter((x) => typeof x === 'number')
  if (ds.length) summary[which] = { authoredMs: 720, actualMsMedian: med(ds), actualMsAll: ds, effectiveFpsMedian: med(ef), inflation: +(med(ds) / 720).toFixed(2) }
}
summary.splashGoneAt = { median: med(Object.values(out).map((r) => r.splashGoneAt)), all: Object.values(out).map((r) => r.splashGoneAt) }
summary.heroPresentAt = { median: med(Object.values(out).map((r) => r.heroPresentAt)), all: Object.values(out).map((r) => r.heroPresentAt) }
summary.longTaskMsInEntranceWindow = { median: med(Object.values(out).map((r) => r.totalLongTaskMsInWindow)), all: Object.values(out).map((r) => r.totalLongTaskMsInWindow) }
console.log('\n================ MEDIANS ================')
console.log(JSON.stringify(summary, null, 2))
fs.writeFileSync(path.join(OUT, `hero-lab-${LABEL}.json`), JSON.stringify({ summary, runs: out }, null, 2))
console.log('wrote', path.join(OUT, `hero-lab-${LABEL}.json`))

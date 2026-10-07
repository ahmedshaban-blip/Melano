/* Splash-latency statistics.
 *
 * The user's complaint is "when Home starts, the animations lag". The intro
 * splash is the gate every entrance animation waits behind, so the number that
 * matters is: how long after navigation does the splash actually leave the
 * screen, and what is the main thread doing in that window?
 *
 * splash-gone is measured from Node by polling the live DOM over CDP: a poll
 * only returns when the main thread can run it, so this measures the same thing
 * the user experiences (when the page becomes responsive enough to update).
 *
 * Variants neutralise one suspected contributor at a time, interleaved, N reps.
 *
 * Usage: LAB_URL=http://127.0.0.1:4174 REPS=6 node perf-lab/splash-lab.mjs
 */
import { chromium } from 'playwright'
import fs from 'node:fs'
import path from 'node:path'

const BASE = process.env.LAB_URL || 'http://127.0.0.1:4174'
const OUT = path.resolve('perf-lab/out')
const REPS = Number(process.env.REPS || 6)
const THROTTLE = Number(process.env.LAB_THROTTLE || 4)
fs.mkdirSync(OUT, { recursive: true })

const VARIANTS = {
  baseline: {},
  'no-banner': { css: '.pwa-install-banner{display:none !important}' },
  'no-fonts': { block: ['**/fonts.googleapis.com/**', '**/fonts.gstatic.com/**'] },
  'no-supabase': { block: ['**/*.supabase.co/**'] },
  'no-marquee': { css: '.home-brands{display:none !important}' },
  'no-entrance-anims': { css: 'main [style*="opacity"]{transition:none !important}' },
  'no-icons-font': { css: '.material-symbols-outlined{font-family:inherit !important;font-size:0 !important}' },
  'no-content-visibility': { css: '.home-promo,.home-newsletter{content-visibility:visible !important}' },
  'all-off': { css: '.pwa-install-banner{display:none !important}.home-brands{display:none !important}main [style*="opacity"]{transition:none !important}', block: ['**/fonts.googleapis.com/**', '**/fonts.gstatic.com/**', '**/*.supabase.co/**'] },
}

const INSTRUMENT = () => {
  const lab = { longTasks: [], frames: [], frameAt: [], h1At: null }
  window.__lab = lab
  const t0 = performance.now()
  try {
    new PerformanceObserver((l) => { for (const e of l.getEntries()) lab.longTasks.push({ t: Math.round(e.startTime), ms: Math.round(e.duration) }) }).observe({ entryTypes: ['longtask'] })
  } catch { /* ignore */ }
  const attach = () => {
    if (!document.documentElement) return requestAnimationFrame(attach)
    const check = () => {
      if (document.querySelector('.home-hero__content h1')) lab.h1At = Math.round(performance.now())
      else requestAnimationFrame(check)
    }
    requestAnimationFrame(check)
  }
  requestAnimationFrame(attach)
  let last = performance.now()
  const tick = (t) => { lab.frames.push(+(t - last).toFixed(2)); lab.frameAt.push(Math.round(t - t0)); last = t; requestAnimationFrame(tick) }
  requestAnimationFrame(tick)
}

async function run(name, cfg, rep) {
  const { css = '', block = [] } = cfg
  const browser = await chromium.launch()
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true,
    serviceWorkers: 'block', reducedMotion: cfg.reducedMotion || 'no-preference',
    userAgent: 'Mozilla/5.0 (Linux; Android 12; Pixel 5) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Mobile Safari/537.36',
  })
  const page = await context.newPage()
  const client = await context.newCDPSession(page)
  await client.send('Performance.enable')
  await client.send('Emulation.setCPUThrottlingRate', { rate: THROTTLE })
  await page.addInitScript(INSTRUMENT)
  if (css) {
    await page.addInitScript((rules) => {
      const apply = () => { const s = document.createElement('style'); s.textContent = rules; (document.head || document.documentElement).appendChild(s) }
      if (document.head) apply(); else document.addEventListener('DOMContentLoaded', apply, { once: true })
    }, css)
  }
  for (const p of block) await page.route(p, (r) => r.abort())

  const nav = page.goto(BASE + '/', { waitUntil: 'domcontentloaded' })
  // Poll the live DOM from Node: a poll only resolves when the main thread is
  // free, so this measures responsiveness, not just DOM state. The splash has
  // to be seen at least once before its disappearance counts.
  const pollStart = Date.now()
  let splashFirstSeenMs = null
  let splashGoneMs = null
  let h1FirstSeenMs = null
  const timeline = []
  while (Date.now() - pollStart < 20000) {
    const state = await page.evaluate(() => ({
      splash: !!document.querySelector('.melano-home-intro'),
      h1: !!document.querySelector('.home-hero__content h1'),
      products: document.querySelectorAll('.product-card').length,
    })).catch(() => null)
    if (state) {
      const t = Date.now() - pollStart
      if (state.splash && splashFirstSeenMs === null) splashFirstSeenMs = t
      if (state.h1 && h1FirstSeenMs === null) h1FirstSeenMs = t
      if (splashFirstSeenMs !== null && !state.splash && splashGoneMs === null) splashGoneMs = t
      timeline.push([t, state.splash ? 1 : 0, state.h1 ? 1 : 0, state.products])
      // stop once the page has settled past the entrance
      if (splashGoneMs !== null && h1FirstSeenMs !== null && t > splashGoneMs + 3000) break
    }
    await new Promise((r) => setTimeout(r, 50))
  }
  await nav.catch(() => { })
  await page.waitForTimeout(1500)
  const lab = await page.evaluate(() => ({
    longTasks: window.__lab.longTasks, h1At: window.__lab.h1At,
    frames: window.__lab.frames, frameAt: window.__lab.frameAt,
  })).catch(() => ({ longTasks: [], frames: [], frameAt: [] }))

  await context.close()
  await browser.close()

  // longest continuous busy streak up to the splash leaving (from long tasks)
  const before = lab.longTasks.filter((t) => t.t <= (splashGoneMs || 0))
  let streak = 0
  let streakEnd = 0
  for (const t of before) { if (t.t <= streakEnd) streakEnd = Math.max(streakEnd, t.t + t.ms); else { streak = Math.max(streak, streakEnd); streakEnd = t.t + t.ms } }
  const busyStreak = Math.max(streak, streakEnd)
  const frames = lab.frames
  const cutoff = (splashGoneMs || 5000) + 2500
  const window2 = frames.filter((_, i) => (lab.frameAt[i] || 0) < cutoff)
  return {
    variant: name, rep,
    splashFirstSeenMs,
    splashGoneMs,
    splashHoldMs: splashFirstSeenMs !== null && splashGoneMs !== null ? splashGoneMs - splashFirstSeenMs : null,
    h1FirstSeenMs,
    gapH1ToSplashGoneMs: splashGoneMs !== null && h1FirstSeenMs !== null ? splashGoneMs - h1FirstSeenMs : null,
    busyStreakMs: Math.round(busyStreak),
    longTasksBeforeSplash: before.length,
    longTaskMsBeforeSplash: before.reduce((a, b) => a + b.ms, 0),
    worstLongTaskBeforeSplash: before.reduce((a, b) => Math.max(a, b.ms), 0),
    framesBeforeSplash: window2.length,
    worstFrameBeforeSplash: window2.length ? Math.max(...window2) : 0,
    framesOver100: window2.filter((f) => f > 100).length,
    slowFrames: frames.map((f, i) => [lab.frameAt[i], f]).filter((x) => x[1] > 100).slice(0, 20),
    timeline: timeline.slice(0, 200),
  }
}

const names = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(VARIANTS)
const results = fs.existsSync(path.join(OUT, 'splash-lab.json')) ? JSON.parse(fs.readFileSync(path.join(OUT, 'splash-lab.json'), 'utf8')) : {}
for (let rep = 1; rep <= REPS; rep++) {
  for (const name of names) {
    if (!(name in VARIANTS)) { console.error('unknown', name); continue }
    process.stdout.write(`rep${rep} ${name.padEnd(22)} ... `)
    try {
      const r = await run(name, VARIANTS[name], rep)
      results[`${name}#${rep}`] = r
      console.log(`splashSeen=${String(r.splashFirstSeenMs).padStart(5)}ms splashHold=${String(r.splashHoldMs).padStart(5)}ms gone=${String(r.splashGoneMs).padStart(6)}ms h1=${String(r.h1FirstSeenMs).padStart(5)}ms longTasks=${String(r.longTasksBeforeSplash).padStart(3)}(${r.longTaskMsBeforeSplash}ms) worstFrame=${String(r.worstFrameBeforeSplash).padStart(7)}ms slowFrames=${JSON.stringify(r.slowFrames.slice(0, 4))}`)
    } catch (e) {
      console.log('FAILED', e.message)
      results[`${name}#${rep}`] = { variant: name, rep, error: e.message }
    }
    fs.writeFileSync(path.join(OUT, 'splash-lab.json'), JSON.stringify(results, null, 2))
  }
}

const agg = {}
for (const v of Object.values(results)) {
  if (v.error || v.splashGoneMs === null) continue
  const a = agg[v.variant] || (agg[v.variant] = { hold: [], seen: [], gone: [], h1: [], streak: [], lt: [], worstFrame: [] })
  a.hold.push(v.splashHoldMs); a.seen.push(v.splashFirstSeenMs); a.gone.push(v.splashGoneMs); a.h1.push(v.h1FirstSeenMs); a.streak.push(v.busyStreakMs); a.lt.push(v.longTaskMsBeforeSplash); a.worstFrame.push(v.worstFrameBeforeSplash)
}
const stat = (arr) => {
  const s = arr.filter((x) => typeof x === 'number').sort((x, y) => x - y)
  if (!s.length) return null
  return { n: s.length, min: s[0], p50: s[Math.floor(s.length / 2)], max: s[s.length - 1] }
}
console.log('\n================ splash timing distribution ================')
console.log('variant'.padEnd(22), 'n', 'seen p50'.padStart(9), 'hold p50'.padStart(9), 'hold max'.padStart(9), 'gone p50'.padStart(9), 'h1 p50'.padStart(8), 'worstFrame p50'.padStart(15))
const summary = {}
for (const [n, a] of Object.entries(agg)) {
  const hold = stat(a.hold)
  const seen = stat(a.seen)
  const gone = stat(a.gone)
  const h = stat(a.h1)
  const wf = stat(a.worstFrame)
  summary[n] = { splashHold: hold, splashFirstSeen: seen, splashGone: gone, h1FirstSeen: h, worstFrame: wf, samples: a.hold }
  console.log(n.padEnd(22), String(a.hold.length).padStart(2), String(seen.p50).padStart(9), String(hold.p50).padStart(9), String(hold.max).padStart(9), String(gone.p50).padStart(9), String(h.p50).padStart(8), String(wf.p50).padStart(15))
}
fs.writeFileSync(path.join(OUT, 'splash-summary.json'), JSON.stringify(summary, null, 2))
console.log('\nwrote', path.join(OUT, 'splash-summary.json'))

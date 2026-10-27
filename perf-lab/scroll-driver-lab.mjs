/* Continuous-scroll driver lab.
 *
 * The wheel-event harness (scroll-nav-lab.mjs) dispatches one CDP wheel event
 * per step, so its frame timing includes Node<->browser round-trip jitter. This
 * harness removes that: the page itself scrolls by a fixed delta on every
 * animation frame, which is what a fling/smooth scroll does, and the page
 * records the frame deltas plus Chrome's own per-frame trace counters.
 *
 * Usage: LAB_URL=http://127.0.0.1:4180 node perf-lab/scroll-driver-lab.mjs
 *        LAB_TAG=desktop LAB_VIEWPORT=desktop node ...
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

/* In-page driver: scroll by `px` per frame, both directions, recording every
 * frame delta. Uses the same rAF clock the compositor uses. */
const DRIVER = () => {
  window.__drive = async ({ px, settleMs }) => {
    const frames = []
    const at = []
    const wait = (ms) => new Promise((r) => setTimeout(r, ms))
    await wait(settleMs)
    const max = () => document.documentElement.scrollHeight - window.innerHeight

    const pass = (dir) => new Promise((resolve) => {
      let last = performance.now()
      let prevY = window.scrollY
      const tick = (t) => {
        frames.push(+(t - last).toFixed(2))
        at.push(Math.round(t))
        last = t
        const y = Math.max(0, Math.min(max(), window.scrollY + dir * px))
        window.scrollTo(0, y)
        const done = dir > 0 ? window.scrollY >= max() - 1 : window.scrollY <= 1
        if (done) resolve()
        else requestAnimationFrame(tick)
        void prevY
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

function metrics(client) {
  return client.send('Performance.getMetrics').then(({ metrics: m }) => Object.fromEntries(m.map((x) => [x.name, x.value])))
}
const q = (arr, p) => { if (!arr.length) return 0; const s = [...arr].sort((a, b) => a - b); return +s[Math.min(s.length - 1, Math.floor(s.length * p))].toFixed(1) }
const ms = (v) => +(v * 1000).toFixed(1)

async function runPage(browser, def) {
  const context = await browser.newContext({
    viewport: VIEWPORT, deviceScaleFactor: DPR, isMobile: MOBILE, hasTouch: MOBILE,
    serviceWorkers: 'block', locale: 'ar-EG', userAgent: UA,
  })
  const page = await context.newPage()
  const client = await context.newCDPSession(page)
  await client.send('Performance.enable')
  if (THROTTLE > 1) await client.send('Emulation.setCPUThrottlingRate', { rate: THROTTLE })
  await page.addInitScript(DRIVER)

  await page.goto(BASE + def.url, { waitUntil: 'load', timeout: 60_000 })
  await page.waitForTimeout(6000)

  const height = await page.evaluate(() => document.documentElement.scrollHeight)
  const nodes = await page.evaluate(() => document.querySelectorAll('*').length)
  const m0 = await metrics(client)
  const res = await page.evaluate(({ px, settleMs }) => window.__drive({ px, settleMs }), { px: 22, settleMs: 250 })
  const m1 = await metrics(client)
  const d = {}
  const a = m0; const b = m1
  for (const k of Object.keys(b)) if (typeof b[k] === 'number' && typeof a[k] === 'number') d[k] = b[k] - a[k]

  await context.close()

  const f = res.frames
  const span = res.at.length ? res.at[res.at.length - 1] - res.at[0] : 0
  return {
    page: def.name, url: def.url, height, nodes,
    frames: f.length,
    scrollMs: span,
    avgFps: f.length ? +(1000 / (f.reduce((x, y) => x + y, 0) / f.length)).toFixed(1) : 0,
    p50: q(f, 0.5), p75: q(f, 0.75), p90: q(f, 0.9), p95: q(f, 0.95),
    worst: f.length ? +Math.max(...f).toFixed(1) : 0,
    over20: f.filter((x) => x > 20).length,
    over25: f.filter((x) => x > 25).length,
    over33: f.filter((x) => x > 33.4).length,
    over50: f.filter((x) => x > 50).length,
    over100: f.filter((x) => x > 100).length,
    taskMs: ms(d.TaskDuration), scriptMs: ms(d.ScriptDuration),
    styleMs: ms(d.RecalcStyleDuration), layoutMs: ms(d.LayoutDuration),
    paintMs: ms(d.LayoutDuration + d.RecalcStyleDuration),
    recalcStyleCount: d.RecalcStyleCount, layoutCount: d.LayoutCount,
    taskPerFrameMs: f.length ? +(ms(d.TaskDuration) / f.length).toFixed(2) : 0,
    slowFrames: f.map((v, i) => [res.at[i] - res.at[0], v]).filter((x) => x[1] > 33.4).slice(0, 20),
  }
}

const browser = await chromium.launch()
const out = []
for (const def of PAGES) {
  process.stdout.write(`${def.name.padEnd(11)} ... `)
  const r = await runPage(browser, def)
  out.push(r)
  console.log(`fps=${String(r.avgFps).padStart(5)} p50=${String(r.p50).padStart(6)} p90=${String(r.p90).padStart(6)} p95=${String(r.p95).padStart(6)} worst=${String(r.worst).padStart(6)} >33=${String(r.over33).padStart(3)} >50=${String(r.over50).padStart(3)} | task/frame=${String(r.taskPerFrameMs).padStart(6)}ms task=${String(r.taskMs).padStart(7)} script=${String(r.scriptMs).padStart(6)} style=${String(r.styleMs).padStart(7)} layout=${String(r.layoutMs).padStart(6)} | nodes=${r.nodes} h=${r.height}`)
}
await browser.close()
fs.writeFileSync(path.join(OUT, `scroll-driver-${TAG}.json`), JSON.stringify(out, null, 2))
console.log('\n-- slowest frames (ms offset, frame ms) --')
for (const r of out) console.log(`  [${r.page}]`, JSON.stringify(r.slowFrames.slice(0, 10)))
console.log('\nwrote', path.join(OUT, `scroll-driver-${TAG}.json`))

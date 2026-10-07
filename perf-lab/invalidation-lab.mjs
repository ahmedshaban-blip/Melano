/* Raw trace capture + invalidation analysis for the Home page load.
 *
 * Answers two questions that summaries cannot:
 *   1. WHY is the document laid out again (LayoutInvalidationTracking /
 *      StyleRecalcInvalidationTracking name the node and the reason).
 *   2. WHAT is the main thread doing outside JS (event totals + which layer/s
 *      rasterise).
 *
 * Timestamps are converted to page-relative ms using the navigationStart mark,
 * so every event can be lined up with the splash / entrance timeline.
 *
 * Usage: LAB_URL=http://127.0.0.1:4174 node perf-lab/invalidation-lab.mjs [label] [throttle]
 */
import { chromium } from 'playwright'
import fs from 'node:fs'
import path from 'node:path'

const BASE = process.env.LAB_URL || 'http://127.0.0.1:4174'
const OUT = path.resolve('perf-lab/out')
fs.mkdirSync(OUT, { recursive: true })
const LABEL = process.argv[2] || 'inval'
const THROTTLE = Number(process.argv[3] || process.env.LAB_THROTTLE || 4)

/* A case neutralises one suspected cause; the invalidation reasons are then
   compared against the baseline, so "fonts changed forced 725 invalidations and a
   1000ms full-document layout" becomes a causal claim. */
const CASES = {
  baseline: {},
  'no-fonts': { block: ['**/fonts.googleapis.com/**', '**/fonts.gstatic.com/**'] },
  'no-banner': { css: '.pwa-install-banner{display:none !important}' },
  'no-banner-anim': { css: '.pwa-install-banner,.pwa-install-banner *{animation:none !important}' },
  'no-banner-glow': { css: '@keyframes roseGlow{0%,100%{box-shadow:0 4px 12px rgba(210,121,175,.3)}50%{box-shadow:0 4px 20px rgba(210,121,175,.55)}}.pwa-install-banner *{animation-name:none !important;animation:none !important}' },
  'no-banner-transition': { css: '.pwa-install-banner{transition:none !important}' },
  'no-fonts+no-banner': { block: ['**/fonts.googleapis.com/**', '**/fonts.gstatic.com/**'], css: '.pwa-install-banner{display:none !important}' },
  'no-material-icons': { block: ['**/fonts.googleapis.com/**'] },
  'no-marquee': { css: '.home-brands{display:none !important}' },
  'no-splash': { css: '.melano-home-intro{display:none !important}' },
  'no-entrance': { css: 'main [style*="opacity"]{transition:none !important}' },
  'no-icons-css': { css: '.material-symbols-outlined{font-family:inherit !important}' },
}
const CASE = process.argv[4] || process.env.LAB_CASE || 'baseline'
if (!(CASE in CASES)) { console.error('unknown case', CASE, Object.keys(CASES).join(' ')); process.exit(1) }
const cfg = CASES[CASE]
const LABEL_FULL = `${LABEL}-${CASE}`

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
if (cfg.css) {
  await page.addInitScript((rules) => {
    const apply = () => { const s = document.createElement('style'); s.textContent = rules; (document.head || document.documentElement).appendChild(s) }
    if (document.head) apply(); else document.addEventListener('DOMContentLoaded', apply, { once: true })
  }, cfg.css)
}
for (const p of cfg.block || []) await page.route(p, (r) => r.abort())

// minimal, page-side: only marks, so relative time exists
await page.addInitScript(() => {
  window.__marks = []
  const mark = (what) => window.__marks.push({ what, t: performance.now() })
  const go = () => {
    if (!document.documentElement) return requestAnimationFrame(go)
    mark('dom-start')
    new MutationObserver(() => {
      if (!document.querySelector('.melano-home-intro') && !window.__splash) { window.__splash = 1; mark('splash-gone') }
      if (document.querySelector('.home-hero__content h1') && !window.__h1) { window.__h1 = 1; mark('h1-present') }
    }).observe(document.body || document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['style', 'class'] })
  }
  requestAnimationFrame(go)
})

const events = []
client.on('Tracing.dataCollected', ({ value }) => { for (const e of value) events.push(e) })
const done = new Promise((res) => client.on('Tracing.tracingComplete', res))

await client.send('Tracing.start', {
  categories: [
    'devtools.timeline',
    'disabled-by-default-devtools.timeline',
    'disabled-by-default-devtools.timeline.invalidationTracking',
    'disabled-by-default-devtools.timeline.stack',
    'disabled-by-default-devtools.timeline.frame',
    'blink.user_timing',
    'cc',
    'latencyInfo',
    'renderer.scheduler',
  ].join(','),
  transferMode: 'ReportEvents',
})
await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' })
await page.waitForTimeout(10000)
const marks = await page.evaluate(() => window.__marks)
await client.send('Tracing.end')
await done
await context.close()
await browser.close()

// ---- timestamps -> page-relative ms ----
const navEvent = events.find((e) => e.name === 'navigationStart') || events.find((e) => e.name === 'TracingStartedInBrowser')
const base = navEvent ? navEvent.ts : events[0].ts
const rel = (ts) => +((ts - base) / 1000).toFixed(1)

// ---- aggregate ----
const totals = new Map()
const layoutEvents = []
const invalidation = new Map()
const styleInvalidation = new Map()
const paints = new Map()
const rasterLayers = new Map()
const longTasks = []

for (const e of events) {
  const dur = e.dur ? e.dur / 1000 : 0
  if (!totals.has(e.name)) totals.set(e.name, { count: 0, totalMs: 0, maxMs: 0 })
  const t = totals.get(e.name)
  t.count++; t.totalMs += dur; t.maxMs = Math.max(t.maxMs, dur)

  if (e.name === 'Layout') {
    const b = e.args?.beginData || {}
    layoutEvents.push({ at: rel(e.ts), ms: +dur.toFixed(1), dirty: b.dirtyObjects, total: b.totalObjects, processingTime: b.layoutRoots ? b.layoutRoots.length : undefined })
  }
  if (e.name === 'LayoutInvalidationTracking') {
    const d = e.args?.data || {}
    const key = `${d.reason || 'unknown'}`
    const v = invalidation.get(key) || { count: 0, nodes: new Set(), totalMs: 0 }
    v.count++; v.totalMs += dur
    if (d.nodeName) v.nodes.add(String(d.nodeName).slice(0, 90))
    invalidation.set(key, v)
  }
  if (e.name === 'StyleRecalcInvalidationTracking') {
    const d = e.args?.data || {}
    const key = `${d.reason || 'unknown'}${d.extraData ? ' :: ' + String(d.extraData).slice(0, 60) : ''}`
    const v = styleInvalidation.get(key) || { count: 0, nodes: new Set() }
    v.count++
    if (d.nodeName) v.nodes.add(String(d.nodeName).slice(0, 90))
    styleInvalidation.set(key, v)
  }
  if (e.name === 'Paint') {
    const node = e.args?.data?.nodeName || 'unknown'
    const v = paints.get(node) || { count: 0, totalMs: 0 }
    v.count++; v.totalMs += dur
    paints.set(node, v)
  }
  if (e.name === 'RasterTask' || e.name === 'Rasterize') {
    const layer = e.args?.tileData ? JSON.stringify(e.args.tileData).slice(0, 80) : (e.args?.data ? JSON.stringify(e.args.data).slice(0, 80) : '?')
    const v = rasterLayers.get(layer) || { count: 0, totalMs: 0 }
    v.count++; v.totalMs += dur
    rasterLayers.set(layer, v)
  }
  if (dur > 50 && (e.name === 'RunTask' || e.name === 'FunctionCall')) {
    longTasks.push({ at: rel(e.ts), name: e.name, ms: +dur.toFixed(1), stack: (e.args?.stackTrace || []).slice(0, 2).map((f) => `${f.functionName || '?'}@${(f.url || '').split('/').slice(-1)[0]}`).join(' <- ') })
  }
}

const top = [...totals.entries()]
  .map(([name, v]) => ({ name, count: v.count, totalMs: +v.totalMs.toFixed(1), maxMs: +v.maxMs.toFixed(1) }))
  .filter((v) => v.totalMs > 5)
  .sort((a, b) => b.totalMs - a.totalMs)

console.log(`\n==== invalidation trace (${LABEL_FULL}, cpu ${THROTTLE}x) ====`)
console.log('case:', CASE, JSON.stringify(cfg))
console.log('marks:', JSON.stringify(marks))
console.log('\n-- headline --')
const metric = (n) => (totals.get(n) || { count: 0, totalMs: 0, maxMs: 0 })
console.log(`  splashGone          ${Math.round((marks.find((m) => m.what === 'splash-gone') || {}).t || -1)} ms`)
console.log(`  h1 present          ${Math.round((marks.find((m) => m.what === 'h1-present') || {}).t || -1)} ms`)
console.log(`  Layout              x${metric('Layout').count}  ${metric('Layout').totalMs.toFixed(0)}ms  max ${metric('Layout').maxMs.toFixed(0)}ms`)
console.log(`  UpdateLayoutTree    x${metric('UpdateLayoutTree').count}  ${metric('UpdateLayoutTree').totalMs.toFixed(0)}ms`)
console.log(`  Paint               ${metric('Paint').totalMs.toFixed(0)}ms over ${metric('Paint').count} paints`)
console.log(`  RasterTask          ${metric('RasterTask').totalMs.toFixed(0)}ms`)
console.log(`  FontsChanged inval. x${(invalidation.get('Fonts changed') || { count: 0 }).count}`)
console.log(`  AddedToLayout inval x${(invalidation.get('Added to layout') || { count: 0 }).count}`)
console.log(`  animation-caused style recalcs x${(styleInvalidation.get('Animation') || { count: 0 }).count || [...styleInvalidation.entries()].filter(([k]) => k.includes('Animation')).reduce((a, [, v]) => a + v.count, 0)}`)
console.log(`  banner paints       ${(paints.get("DIV class='pwa-install-banner pwa-visible'") || { totalMs: 0 }).totalMs.toFixed(0)}ms / ${(paints.get("DIV class='pwa-install-banner pwa-visible'") || { count: 0 }).count} times`)
console.log(`  BeginMainFrame      x${metric('ProxyMain::BeginMainFrame').count}  commits x${metric('Commit').count}`)

console.log('\n-- main-thread event totals (>5ms) --')
for (const t of top.slice(0, 28)) console.log(`  ${t.name.padEnd(48)} x${String(t.count).padStart(6)}  total=${String(t.totalMs).padStart(9)}ms  max=${t.maxMs}ms`)

console.log('\n-- Layout events (why the document is laid out again) --')
for (const l of layoutEvents.sort((a, b) => b.ms - a.ms).slice(0, 20)) {
  console.log(`  at ${String(l.at).padStart(8)}ms  ${String(l.ms).padStart(8)}ms  dirtyObjects=${l.dirty} totalObjects=${l.total}`)
}

console.log('\n-- LayoutInvalidationTracking reasons --')
for (const [reason, v] of [...invalidation.entries()].sort((a, b) => b[1].count - a[1].count).slice(0, 15)) {
  console.log(`  x${String(v.count).padStart(5)}  ${reason}\n        nodes: ${[...v.nodes].slice(0, 4).join(' | ')}`)
}

console.log('\n-- StyleRecalcInvalidationTracking reasons --')
for (const [reason, v] of [...styleInvalidation.entries()].sort((a, b) => b[1].count - a[1].count).slice(0, 15)) {
  console.log(`  x${String(v.count).padStart(5)}  ${reason}\n        nodes: ${[...v.nodes].slice(0, 4).join(' | ')}`)
}

console.log('\n-- Paint by node --')
for (const [node, v] of [...paints.entries()].sort((a, b) => b[1].totalMs - a[1].totalMs).slice(0, 15)) {
  console.log(`  ${String(v.totalMs.toFixed(1)).padStart(8)}ms  x${String(v.count).padStart(5)}  ${node}`)
}

console.log('\n-- Raster by tile/layer --')
for (const [layer, v] of [...rasterLayers.entries()].sort((a, b) => b[1].totalMs - a[1].totalMs).slice(0, 10)) {
  console.log(`  ${String(v.totalMs.toFixed(1)).padStart(8)}ms  x${String(v.count).padStart(5)}  ${layer}`)
}

console.log('\n-- longest tasks --')
for (const t of longTasks.sort((a, b) => b.ms - a.ms).slice(0, 12)) console.log(`  at ${String(t.at).padStart(8)}ms  ${t.name} ${t.ms}ms  ${t.stack}`)

fs.writeFileSync(path.join(OUT, `invalidation-${LABEL_FULL}.json`), JSON.stringify({ case: CASE, cfg, marks, top, layoutEvents, invalidation: [...invalidation.entries()].map(([k, v]) => [k, v.count, [...v.nodes].slice(0, 6)]), styleInvalidation: [...styleInvalidation.entries()].map(([k, v]) => [k, v.count, [...v.nodes].slice(0, 6)]), paints: [...paints.entries()], rasterLayers: [...rasterLayers.entries()], longTasks: longTasks.slice(0, 40) }, null, 2))
fs.writeFileSync(path.join(OUT, `invalidation-${LABEL_FULL}-raw.json`), JSON.stringify(events))
console.log('\nwrote', path.join(OUT, `invalidation-${LABEL_FULL}.json`), '+ raw')

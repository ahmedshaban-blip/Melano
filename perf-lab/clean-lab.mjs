/* Clean-room load measurement: NO page-side instrumentation at all.
 *
 * Only CDP is used (Performance.getMetrics sampled from Node, Profiler sampling,
 * screenshots). This is the ground truth for "how long is the main thread busy,
 * what is it busy with, and when does the splash actually leave the screen".
 *
 * Usage: LAB_URL=http://127.0.0.1:4174 node perf-lab/clean-lab.mjs [label]
 */
import { chromium } from 'playwright'
import fs from 'node:fs'
import path from 'node:path'

const BASE = process.env.LAB_URL || 'http://127.0.0.1:4174'
const OUT = path.resolve('perf-lab/out')
fs.mkdirSync(OUT, { recursive: true })
const LABEL = process.argv[2] || 'clean'
const THROTTLE = Number(process.env.LAB_THROTTLE || 4)

function metrics(client) {
  return client.send('Performance.getMetrics').then(({ metrics: m }) => Object.fromEntries(m.map((x) => [x.name, x.value])))
}

async function run(url, { css = '', block = [], label = '' } = {}) {
  const browser = await chromium.launch()
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true,
    serviceWorkers: 'block',
    userAgent: 'Mozilla/5.0 (Linux; Android 12; Pixel 5) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Mobile Safari/537.36',
  })
  const page = await context.newPage()
  const client = await context.newCDPSession(page)
  await client.send('Performance.enable')
  if (THROTTLE > 1) await client.send('Emulation.setCPUThrottlingRate', { rate: THROTTLE })
  if (css) {
    await page.addInitScript((rules) => {
      const apply = () => { const s = document.createElement('style'); s.textContent = rules; (document.head || document.documentElement).appendChild(s) }
      if (document.head) apply(); else document.addEventListener('DOMContentLoaded', apply, { once: true })
    }, css)
  }
  for (const p of block) await page.route(p, (r) => r.abort())

  const samples = []
  const t0 = Date.now()
  await client.send('Profiler.enable')
  await client.send('Profiler.setSamplingInterval', { interval: 500 })
  await client.send('Profiler.start')
  const navPromise = page.goto(BASE + url, { waitUntil: 'domcontentloaded' })

  // sample main-thread counters from Node; does not touch the page
  const sampler = (async () => {
    for (let i = 0; i < 45; i++) {
      await new Promise((r) => setTimeout(r, 200))
      try {
        const m = await metrics(client)
        samples.push({ t: Date.now() - t0, task: m.TaskDuration * 1000, script: m.ScriptDuration * 1000, layout: m.LayoutDuration * 1000, style: m.RecalcStyleDuration * 1000, nodes: m.Nodes })
      } catch { /* page may be navigating */ }
      // screenshot the splash state (visual only, not part of the measurement)
      if (i === 5 || i === 12 || i === 22) {
        try { fs.writeFileSync(path.join(OUT, `shot-${LABEL}-t${(i * 200 / 1000).toFixed(1)}s.png`), await page.screenshot({ type: 'png' })) } catch { /* ignore */ }
      }
    }
  })()

  await navPromise
  await sampler
  const { profile } = await client.send('Profiler.stop')

  // where did the splash leave? sample the DOM once, at the end, cheaply.
  const finalState = await page.evaluate(() => ({
    splashPresent: !!document.querySelector('.melano-home-intro'),
    h1: !!document.querySelector('.home-hero__content h1'),
    products: document.querySelectorAll('.product-card').length,
    images: document.querySelectorAll('img').length,
    imagesLoaded: [...document.querySelectorAll('img')].filter((i) => i.complete && i.naturalWidth > 0).length,
    docs: document.querySelectorAll('*').length,
  })).catch(() => null)

  // aggregate the CPU profile by function
  const nodes = new Map(profile.nodes.map((n) => [n.id, n]))
  const self = new Map()
  const dt = profile.timeDeltas || []
  const samplesArr = profile.samples || []
  for (let i = 0; i < samplesArr.length; i++) {
    const n = nodes.get(samplesArr[i])
    if (!n) continue
    const cf = n.callFrame
    const key = `${cf.functionName || '(anon)'}  ${(cf.url || '').split('/').slice(-1)[0]}:${cf.lineNumber + 1}`
    self.set(key, (self.get(key) || 0) + (dt[i] || 0))
  }
  const top = [...self.entries()].sort((a, b) => b[1] - a[1]).slice(0, 45).map(([k, us]) => ({ fn: k, ms: +(us / 1000).toFixed(1) }))

  await context.close()
  await browser.close()

  const phases = []
  for (let i = 1; i < samples.length; i++) {
    phases.push({
      t: samples[i].t,
      dTask: +(samples[i].task - samples[i - 1].task).toFixed(1),
      dScript: +(samples[i].script - samples[i - 1].script).toFixed(1),
      dLayout: +(samples[i].layout - samples[i - 1].layout).toFixed(1),
      dStyle: +(samples[i].style - samples[i - 1].style).toFixed(1),
      nodes: samples[i].nodes,
    })
  }
  const last = samples[samples.length - 1] || {}
  return {
    label, url, throttle: THROTTLE,
    total: { taskMs: +last.task?.toFixed(1), scriptMs: +last.script?.toFixed(1), layoutMs: +last.layout?.toFixed(1), styleMs: +last.style?.toFixed(1), nodes: last.nodes },
    phases,
    profile: top,
    finalState,
  }
}

const cases = {
  home: ['/', {}],
  'home-no-banner': ['/', { css: '.pwa-install-banner{display:none !important}' }],
  'home-no-supabase': ['/', { block: ['**/*.supabase.co/**'] }],
  'home-no-images': ['/', { block: ['**/images/**'] }],
  'home-no-anims': ['/', { css: 'main [style*="opacity"]{transition:none !important}' }],
  'terms-control': ['/terms', {}],
  'collection-control': ['/collection', {}],
}
const which = process.argv[3] ? [process.argv[3]] : Object.keys(cases)
const out = {}
for (const name of which) {
  const [url, cfg] = cases[name]
  console.log('running clean case', name)
  out[`${name}`] = await run(url, { ...cfg, label: `${LABEL}-${name}` })
  const o = out[name]
  console.log(`  total task=${o.total.taskMs}ms script=${o.total.scriptMs}ms layout=${o.total.layoutMs}ms style=${o.total.styleMs}ms nodes=${o.total.nodes}`)
  console.log('  busiest 200ms windows:', JSON.stringify(o.phases.sort((a, b) => b.dTask - a.dTask).slice(0, 6)))
  console.log('  top JS:', o.profile.slice(0, 12).map((p) => `${p.ms}ms ${p.fn}`).join(' | '))
  fs.writeFileSync(path.join(OUT, `clean-${LABEL}.json`), JSON.stringify(out, null, 2))
}
console.log('wrote', path.join(OUT, `clean-${LABEL}.json`))

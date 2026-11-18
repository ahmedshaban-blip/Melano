// A/B proof: for each product image, load it BOTH ways and compare.
//
//   A) via wsrv.nl   — the old default path (proxy sends its own Referer)
//   B) direct        — the current path (browser sends the site's Referer)
//
// Goal: prove whether the failures were caused by the IMAGE LINKS (hosts that
// refuse embedding) or by the SERVICE (wsrv.nl). The decisive column is what
// happens to the SAME url under each strategy.
//
// Usage: node perf-lab/probe-ab-wsrv-vs-direct.mjs <file-with-urls>
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'

const urlFile = process.argv[2]
const urls = readFileSync(urlFile, 'utf8').split(/\r?\n/).map((s) => s.trim()).filter(Boolean)

const { optimizeImageUrl } = await import(
  pathToFileURL(resolve(process.cwd(), 'src/shared/utils/imageOptimizer.js')).href
)

// The storefront's origin: this is the Referer an embedded <img> carries.
const SITE_REFERER = 'https://melano.store/'
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
const TIMEOUT_MS = 15000
const CONCURRENCY = 5

async function probe(url, { referer } = {}) {
  const started = Date.now()
  const headers = {
    'user-agent': UA,
    accept: 'image/avif,image/webp,image/*,*/*;q=0.8',
  }
  if (referer) headers.referer = referer
  try {
    const res = await fetch(url, { headers, redirect: 'follow', signal: AbortSignal.timeout(TIMEOUT_MS) })
    const type = res.headers.get('content-type') || ''
    const buf = await res.arrayBuffer()
    return { code: res.status, type, bytes: buf.byteLength, ms: Date.now() - started, ok: res.ok && type.startsWith('image/') }
  } catch (e) {
    return { code: 'ERR', type: e.name, bytes: 0, ms: Date.now() - started, ok: false }
  }
}

const rows = []
let index = 0
await Promise.all(Array.from({ length: CONCURRENCY }, async () => {
  while (index < urls.length) {
    const raw = urls[index]
    index += 1
    const proxied = optimizeImageUrl(raw, { width: 400, proxy: true })
    // A: exactly what wsrv would fetch for this site. wsrv does not forward our
    //    Referer, but the ORIGIN still sees a foreign origin — so we send a
    //    neutral cross-site referer to model "someone else's site embeds it".
    const viaWsrv = await probe(proxied, { referer: SITE_REFERER })
    // B: what the browser does now — origin fetched with the site's Referer.
    const direct = await probe(raw, { referer: SITE_REFERER })
    rows.push({ raw, proxied, viaWsrv, direct })
  }
}))

const wsrvOk = rows.filter((r) => r.viaWsrv.ok)
const wsrvFail = rows.filter((r) => !r.viaWsrv.ok)
const directOk = rows.filter((r) => r.direct.ok)
const directFail = rows.filter((r) => !r.direct.ok)

// The decisive intersections.
const wsrvFailDirectOk = rows.filter((r) => !r.viaWsrv.ok && r.direct.ok)
const wsrvOkDirectFail = rows.filter((r) => r.viaWsrv.ok && !r.direct.ok)
const bothFail = rows.filter((r) => !r.viaWsrv.ok && !r.direct.ok)

console.log('=== A/B: wsrv.nl (A) vs direct (B) — SAME urls ===')
console.log(`total images          ${rows.length}`)
console.log('')
console.log(`A  via wsrv.nl  OK    ${wsrvOk.length}`)
console.log(`A  via wsrv.nl  FAIL  ${wsrvFail.length}`)
console.log(`B  direct       OK    ${directOk.length}`)
console.log(`B  direct       FAIL  ${directFail.length}`)
console.log('')
console.log('--- decisive ---')
console.log(`wsrv FAIL but direct OK   ${wsrvFailDirectOk.length}   <- the SERVICE is what breaks these`)
console.log(`wsrv OK   but direct FAIL ${wsrvOkDirectFail.length}   <- the LINK/host breaks these`)
console.log(`both FAIL                 ${bothFail.length}   <- host refuses embedding by any route`)
console.log('')

if (bothFail.length) {
  console.log('--- both FAIL (their origin refuses embedded requests) ---')
  for (const r of bothFail) console.log(`A=${r.viaWsrv.code}/${r.viaWsrv.type}  B=${r.direct.code}/${r.direct.type}  ${r.raw.slice(0, 78)}`)
  console.log('')
}
if (wsrvFailDirectOk.length) {
  console.log('--- wsrv FAIL but DIRECT works (wsrv-specific failures) ---')
  for (const r of wsrvFailDirectOk) console.log(`A=${r.viaWsrv.code}/${r.viaWsrv.type}  B=${r.direct.code}/${r.direct.type}  ${r.raw.slice(0, 78)}`)
  console.log('')
}
if (wsrvOkDirectFail.length) {
  console.log('--- wsrv OK but DIRECT fails (link/host-specific) ---')
  for (const r of wsrvOkDirectFail) console.log(`A=${r.viaWsrv.code}/${r.viaWsrv.type}  B=${r.direct.code}/${r.direct.type}  ${r.raw.slice(0, 78)}`)
  console.log('')
}
if (directFail.length) {
  console.log(`--- ALL direct failures (${directFail.length}) ---`)
  for (const r of directFail) console.log(`B=${r.direct.code}/${r.direct.type}  A=${r.viaWsrv.code}/${r.viaWsrv.type}  ${r.raw.slice(0, 78)}`)
  console.log('')
}

const avg = (list, pick) => list.length ? Math.round(list.reduce((s, r) => s + pick(r), 0) / list.length) : 0
console.log('--- latency (successful loads) ---')
console.log(`A wsrv   avg ${avg(wsrvOk, (r) => r.viaWsrv.ms)}ms   max ${wsrvOk.length ? Math.max(...wsrvOk.map((r) => r.viaWsrv.ms)) : 0}ms`)
console.log(`B direct avg ${avg(directOk, (r) => r.direct.ms)}ms   max ${directOk.length ? Math.max(...directOk.map((r) => r.direct.ms)) : 0}ms`)
console.log('')
console.log('--- bytes (successful loads) ---')
const sum = (list, pick) => list.reduce((s, r) => s + pick(r), 0)
console.log(`A wsrv   avg ${Math.round(sum(wsrvOk, (r) => r.viaWsrv.bytes) / (wsrvOk.length || 1) / 1024)}KB`)
console.log(`B direct avg ${Math.round(sum(directOk, (r) => r.direct.bytes) / (directOk.length || 1) / 1024)}KB`)

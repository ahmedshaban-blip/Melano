// Checks every live product image URL the way the BROWSER now loads it: direct,
// no proxy. This is the tight loop for "some images still don't show".
//
// Run: node perf-lab/probe-direct-images.mjs <file-with-one-url-per-line>
import { readFileSync } from 'node:fs'

const urlFile = process.argv[2]
const urls = readFileSync(urlFile, 'utf8').split(/\r?\n/).map((s) => s.trim()).filter(Boolean)

const TIMEOUT_MS = 15_000
// A real browser sends these; several hosts (Cloudflare-shop fronts, Shopify,
// Amazon) reject requests without them or with a bot-like UA.
const BROWSER_HEADERS = {
  'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  accept: 'image/avif,image/webp,image/apng,image/*,*/*;q=0.8',
  'accept-language': 'ar,en;q=0.9',
}

async function probe(u) {
  const started = Date.now()
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
  try {
    const res = await fetch(u, { signal: controller.signal, headers: BROWSER_HEADERS, redirect: 'follow' })
    const buf = await res.arrayBuffer()
    const type = res.headers.get('content-type') || ''
    return { code: res.status, ms: Date.now() - started, bytes: buf.byteLength, type, ok: res.ok && type.startsWith('image/') }
  } catch (err) {
    return { code: 'ERR', ms: Date.now() - started, bytes: 0, type: '', err: err.name, ok: false }
  } finally {
    clearTimeout(timer)
  }
}

const CONCURRENCY = 6
const results = []
let index = 0
await Promise.all(Array.from({ length: CONCURRENCY }, async () => {
  while (index < urls.length) {
    const current = urls[index]
    index += 1
    results.push({ raw: current, ...(await probe(current)) })
  }
}))

const good = results.filter((r) => r.ok)
const bad = results.filter((r) => !r.ok)
console.log('=== DIRECT IMAGE HEALTH ===')
console.log(`total      ${results.length}`)
console.log(`loading    ${good.length}`)
console.log(`FAILING    ${bad.length}`)
console.log('\n--- failures (status, ms, content-type) ---')
for (const r of bad.sort((a, b) => String(a.code).localeCompare(String(b.code)))) {
  console.log(`${r.code}\t${r.ms}ms\t${r.type || r.err || ''}\t${r.raw.slice(0, 95)}`)
}
console.log('\n--- hosts of failures ---')
const hosts = {}
for (const r of bad) {
  try { const h = new URL(r.raw).hostname; hosts[h] = (hosts[h] || 0) + 1 } catch {}
}
Object.entries(hosts).sort((a, b) => b[1] - a[1]).forEach(([h, n]) => console.log(`${n}\t${h}`))

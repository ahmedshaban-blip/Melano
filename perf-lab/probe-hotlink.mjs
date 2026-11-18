// Full-catalogue hotlink audit: for each real product image, fetch it the way
// the SITE does (cross-site referer) and classify the response.
import { readFileSync } from 'node:fs'

const urls = readFileSync(process.argv[2], 'utf8').split(/\r?\n/).map((s) => s.trim()).filter(Boolean)
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
const REFERER = 'https://melano.store/'

async function probe(u) {
  try {
    const res = await fetch(u, {
      headers: {
        'user-agent': UA,
        accept: 'image/avif,image/webp,image/*,*/*;q=0.8',
        referer: REFERER,
        'sec-fetch-dest': 'image',
        'sec-fetch-mode': 'no-cors',
        'sec-fetch-site': 'cross-site',
      },
      redirect: 'follow',
      signal: AbortSignal.timeout(12000),
    })
    const type = res.headers.get('content-type') || ''
    // Read a little to confirm it is a real raster, then stop.
    const reader = res.body?.getReader?.()
    let firstBytes = 0
    if (reader) {
      const { value } = await reader.read()
      firstBytes = value?.length || 0
      reader.cancel().catch(() => {})
    }
    const ok = res.ok && type.startsWith('image/')
    return { code: res.status, type, ok, firstBytes }
  } catch (e) {
    return { code: 'ERR', type: e.name, ok: false, firstBytes: 0 }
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

const bad = results.filter((r) => !r.ok)
console.log('=== EMBEDDED (cross-site referer) IMAGE HEALTH ===')
console.log(`total     ${results.length}`)
console.log(`loading   ${results.length - bad.length}`)
console.log(`BLOCKED   ${bad.length}`)
console.log('\n--- blocked (status / content-type) ---')
for (const r of bad) console.log(`${r.code}\t${r.type}\t${r.raw.slice(0, 92)}`)
console.log('\n--- blocked hosts ---')
const hosts = {}
for (const r of bad) { try { const h = new URL(r.raw).hostname; hosts[h] = (hosts[h] || 0) + 1 } catch {} }
Object.entries(hosts).sort((a, b) => b[1] - a[1]).forEach(([h, n]) => console.log(`${n}\t${h}`))

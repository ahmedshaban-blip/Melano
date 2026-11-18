// Proves the referer sensitivity of ONE specific image: 200 with no referer
// (how the dashboard loads it), blocked when embedded (how the storefront loads it).
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
const IMAGE = 'https://alhabeebmarket.com/storage/product/24136/18533.jpg'

async function probe(label, headers) {
  try {
    const res = await fetch(IMAGE, { headers: { 'user-agent': UA, accept: 'image/*,*/*;q=0.8', ...headers }, redirect: 'follow', signal: AbortSignal.timeout(15000) })
    const buf = Buffer.from(await res.arrayBuffer())
    const type = res.headers.get('content-type') || ''
    const isImage = buf.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff])) || buf.subarray(0, 4).toString() === 'RIFF'
    console.log(`${label}`)
    console.log(`  status      : ${res.status}`)
    console.log(`  content-type: ${type}`)
    console.log(`  bytes       : ${buf.length}`)
    console.log(`  real bytes? : ${isImage ? 'YES (raster)' : 'NO — ' + JSON.stringify(buf.subarray(0, 40).toString().replace(/\s+/g, ' '))}`)
    console.log('')
  } catch (e) {
    console.log(`${label}\n  ERR ${e.name}\n`)
  }
}

await probe('A) No Referer  (= how the dashboard opens it)', {})
await probe('B) Referer: https://melano.store/  (= embedded in the store)', { referer: 'https://melano.store/' })
await probe('C) Referer: http://5.5.5.59:4173/  (= embedded, local dev)', { referer: 'http://5.5.5.59:4173/' })

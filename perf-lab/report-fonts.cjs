const r = require('../perf-lab/out/font-report.json')
const loaded = r.loaded.faces.filter((f) => f.status === 'loaded')
const byFam = {}
for (const f of loaded) { const k = f.family + ' ' + f.weight; byFam[k] = (byFam[k] || 0) + 1 }
console.log('LOADED faces (family weight -> files):')
for (const [k, v] of Object.entries(byFam).sort()) console.log('  ', k, '->', v)
console.log('\ncomputed font-family usage on the page:')
for (const [fam, v] of Object.entries(r.loaded.usage).sort((a, b) => b[1].count - a[1].count)) {
  console.log('  ' + String(v.count).padStart(4) + ' els  ' + fam.slice(0, 85) + '  e.g. <' + v.tag + '> ' + JSON.stringify(v.sample))
}
console.log('\nfont files fetched (kB, at ms):')
for (const f of r.rel) console.log('  ' + (f.size / 1024).toFixed(1).padStart(7) + ' kB  at ' + String(f.atMs).padStart(5) + 'ms  ' + f.url.split('/').pop().slice(0, 55))
console.log('\ntotal kB:', (r.totalBytes / 1024).toFixed(1), '| css2 bytes:', JSON.stringify(r.css.map((c) => c.bytes)))

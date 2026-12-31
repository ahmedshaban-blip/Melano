const r = require('./cold2.json');
const t0 = r.requests[0].t;
const scripts = r.requests.filter((q) => q.type === 'Script');
console.log('scripts count', scripts.length, 'encoded', scripts.reduce((s, q) => s + (q.encodedBytes || 0), 0));
const proto = {};
for (const q of r.requests) { const k = (q.host || '?') + ' ' + (q.protocol || '?'); proto[k] = (proto[k] || 0) + 1; }
console.log('protocols', proto);
const seen = new Map();
for (const q of r.requests) { if (!seen.has(q.host)) seen.set(q.host, q.cacheControl); }
console.log('cacheControl by host', [...seen.entries()]);
const first10 = r.requests.filter((q) => q.t - t0 < 10);
console.log('first10 count', first10.length, 'bytes', first10.reduce((s, q) => s + (q.encodedBytes || 0), 0));
console.log('all count', r.requests.length, 'bytes', r.requests.reduce((s, q) => s + (q.encodedBytes || 0), 0));
const img = r.requests.filter((q) => q.type === 'Image');
console.log('images', img.map((q) => [(Math.round((q.t - t0) * 10) / 10) + 's', q.encodedBytes, (q.host || '') + q.url.replace(/^https?:\/\/[^/]+/, '').slice(0, 50)]));
console.log('nav', r.paints);
console.log('lcp', JSON.stringify(r.lcp));
console.log('cls', r.cls.total);
console.log('coverage css', JSON.stringify(r.cssCoverage));
console.log('main', JSON.stringify(r.main));

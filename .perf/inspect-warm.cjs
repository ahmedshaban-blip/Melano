const w = require('./warm.json');
console.log('state', w.state);
console.log('paints', w.paints, 'cls', w.cls, 'tbt', w.tbt);
console.log('lcp', w.lcp);
console.log('marks', w.marks);
console.log('net', JSON.stringify(w.network));
const t0 = w.requests[0].t;
for (const q of w.requests) {
  console.log(Math.round((q.t - t0) * 1000), q.type, q.status, q.fromDisk, q.fromCache, q.encodedBytes, q.url.replace(/^https?:\/\/[^/]+/, '').slice(0, 70));
}

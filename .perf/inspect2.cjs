const r = require('./cold2.json');
const t0 = r.requests[0].t;
for (const q of r.requests) {
  const s = Math.round((q.t - t0) * 1000);
  const e = q.end ? Math.round((q.end - t0) * 1000) : null;
  const path = q.url.replace(/^https?:\/\/[^/]+/, '').slice(0, 70);
  console.log(String(s).padStart(6), e !== null ? String(e).padStart(6) : '     -', String(q.status || q.failed || '').padStart(4), String(q.encodedBytes || 0).padStart(7), String(q.type || '').padEnd(9), String(q.host || '').slice(0, 26).padEnd(26), path);
}
console.log('--- supabase');
for (const q of r.requests.filter((x) => x.host.includes('supabase'))) {
  console.log(q.method, q.type, 'start', ((q.t - t0) * 1000).toFixed(0), 'end', q.end ? ((q.end - t0) * 1000).toFixed(0) : '?', 'dur', q.end ? ((q.end - q.t) * 1000).toFixed(0) : '?', 'status', q.status, 'len', q.encodedBytes);
}
console.log('--- longtasks', r.longtasks.map((t) => t.start + ':' + t.dur).join(' '));
console.log('--- loaf');
for (const l of r.loaf) console.log({ s: l.start, d: l.dur, b: l.blocking, r: l.renderStart, sal: l.styleAndLayout, scripts: l.scripts });
console.log('--- shifts', r.cls.shifts);

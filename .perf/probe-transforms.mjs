const urls = [
 'https://stuhm.com/wp-content/uploads/2025/11/%D8%BA%D8%B3%D9%88%D9%84-%D9%85%D9%88%D9%8A%D8%B3%D8%AA-%D9%88%D8%A7%D9%86-%D8%A7%D9%84%D8%A7%D8%AE%D8%B6%D8%B1.webp',
 'https://azizonline.com/wp-content/uploads/2024/06/1717243816_599.jpg',
 'https://www.alba-egypt.com/cdn/shop/files/offer-argento-night-cream-11offer-argento-night-cream-11my-store102ar0103night-cream-60-7212547.png?v=1782206659',
 'https://elghazawy.b-cdn.net/270406/%D9%85%D8%AC%D9%85%D9%88%D8%B9%D8%A9-%D8%AD%D9%8A%D8%A7%D9%87-%D8%B3%D8%AA%D8%B1%D8%A7%D9%84%D9%8A%D9%86-%D8%BA%D8%B3%D9%88%D9%84-%D9%84%D9%84%D9%88%D8%AC%D9%87-%D9%88%D8%A7%D9%84%D8%AC%D8%B3%D9%85%2B-%D8%AD%D9%84%D9%8A%D8%A8-%D8%A7%D9%84%D9%85%D8%B1%D8%B7%D8%A8-%D9%84%D9%84%D8%AC%D8%B3%D9%85%2B--%D9%83%D8%B1%D9%8A%D9%85-%D9%84%D9%84%D9%8A%D8%AF%D9%8A%D9%86%2B-%D9%85%D8%B1%D8%B7%D8%A8-%D9%84%D9%84%D8%B4%D9%81%D8%A7%D9%87.webp'
];
async function check(label, url, headers={}) {
  const t=Date.now();
  try {
    const r = await fetch(url, { method:'GET', headers:{Range:'bytes=0-0', ...headers} });
    const len = r.headers.get('content-range') || r.headers.get('content-length');
    const ct = r.headers.get('content-type');
    console.log(label, r.status, len, ct, (Date.now()-t)+'ms');
    r.body?.cancel();
  } catch(e) { console.log(label, 'ERR', e.message); }
}
(async()=>{
  for (const u of urls) {
    console.log('\nURL', u.slice(0,80));
    await check('orig', u);
    const noq = u.split('?')[0];
    await check('+width=400', noq + (noq.includes('?')?'&':'?') + 'width=400');
    await check('+w=400', noq + (noq.includes('?')?'&':'?') + 'w=400');
    if (noq.endsWith('.webp')) await check('-400x400.webp', noq.replace(/\.webp$/, '-400x400.webp'));
    if (noq.endsWith('.jpg')) await check('-400x400.jpg', noq.replace(/\.jpg$/, '-400x400.jpg'));
    if (noq.endsWith('.png')) await check('-400x400.png', noq.replace(/\.png$/, '-400x400.png'));
  }
})();

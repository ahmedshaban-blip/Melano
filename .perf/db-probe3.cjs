const fs=require('fs');
const env=Object.fromEntries(fs.readFileSync('.env','utf8').split(/\r?\n/).filter(l=>l&&!l.startsWith('#')&&l.includes('=')).map(l=>{const i=l.indexOf('=');return [l.slice(0,i).trim(), l.slice(i+1).trim()];}));
const url=env.VITE_SUPABASE_URL, key=env.VITE_SUPABASE_PUBLISHABLE_KEY;
(async()=>{
  const active='\u0646\u0634\u0637';
  const qs=`select=id,title,brand,category,price,original_price,status,image_urls,created_at&status=eq.${encodeURIComponent(active)}&order=created_at.desc`;
  const res=await fetch(`${url}/rest/v1/products?${qs}`, {headers:{apikey:key, Authorization:`Bearer ${key}`, Prefer:'count=exact'}});
  console.log('status', res.status, res.headers.get('content-range'));
  const rows=await res.json();
  console.log('rows', rows.length, 'bytes', JSON.stringify(rows).length);
  if(!rows.length){ console.log(rows); return; }
  const hosts={}; let imgs=0;
  for(const r of rows){ for(const u of (r.image_urls||[])){ imgs++; try{ const h=new URL(u).hostname; hosts[h]=(hosts[h]||0)+1;}catch{hosts['local']=(hosts['local']||0)+1;} } }
  console.log('imgs', imgs, hits=hosts);
  console.log('first4', rows.slice(0,4).map(r=>({id:r.id,category:r.category,price:r.price,orig:r.original_price,img:(r.image_urls||[])[0]?.slice(0,90),created:r.created_at})));
  console.log('categories', [...new Set(rows.map(r=>r.category).filter(Boolean))]);
  console.log('saleCount', rows.filter(r=>r.original_price && Number(r.original_price)>Number(r.price)).length);
  const all=[...new Set(rows.flatMap(r=>r.image_urls||[]))];
  console.log('unique urls', all.length);
  for(const u of all.slice(0,12)) console.log(u.slice(0,120));
})().catch(e=>console.log('ERR',e.message));

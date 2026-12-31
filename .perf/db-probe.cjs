const fs=require('fs');
const env=Object.fromEntries(fs.readFileSync('.env','utf8').split(/\r?\n/).filter(l=>l&&!l.startsWith('#')&&l.includes('=')).map(l=>{const i=l.indexOf('=');return [l.slice(0,i).trim(), l.slice(i+1).trim()];}));
const url=env.VITE_SUPABASE_URL, key=env.VITE_SUPABASE_PUBLISHABLE_KEY;
(async()=>{
  if(!url||!key){console.log('no creds');return;}
  const res=await fetch(`${url}/rest/v1/products?select=id,title,brand,category,price,original_price,status,image_urls,created_at&status=eq.${encodeURIComponent('???')}&order=created_at.desc`, {headers:{apikey:key, Authorization:`Bearer ${key}`}});
  console.log('status', res.status);
  const rows=await res.json();
  if(!Array.isArray(rows)){console.log(rows);return;}
  console.log('active rows', rows.length, 'bytes', JSON.stringify(rows).length);
  const hosts={}; let imgs=0;
  for(const r of rows){ for(const u of (r.image_urls||[])){ imgs++; try{ const h=new URL(u).hostname; hosts[h]=(hosts[h]||0)+1;}catch{hosts['local']=(hosts['local']||0)+1;} } }
  console.log('imgs', imgs, hosts);
  console.log('first4', rows.slice(0,4).map(r=>({id:r.id,category:r.category,price:r.price,orig:r.original_price,imgs:r.image_urls?.length,img:(r.image_urls||[])[0],created:r.created_at})));
  console.log('categories', [...new Set(rows.map(r=>r.category).filter(Boolean))]);
  console.log('saleCount', rows.filter(r=>r.original_price && Number(r.original_price)>Number(r.price)).length);
  console.log('sample urls');
  const all=[...new Set(rows.flatMap(r=>r.image_urls||[]))];
  console.log('unique urls', all.length);
  for(const u of all.slice(0,25)) console.log(u.slice(0,150));
})().catch(e=>console.log('ERR', e.message));

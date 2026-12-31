const fs = require('fs');
const env = Object.fromEntries(fs.readFileSync('.env','utf8').split(/\r?\n/).filter(l=>/^[A-Z0-9_]+=/.test(l)).map(l=>{const i=l.indexOf('=');return [l.slice(0,i), l.slice(i+1)]}));
const url = env.VITE_SUPABASE_URL; const key = env.VITE_SUPABASE_PUBLISHABLE_KEY;
async function req(path){ const r = await fetch(url+'/rest/v1/'+path,{headers:{apikey:key,Authorization:'Bearer '+key,'Accept-Encoding':'gzip'}}); const buf = await r.arrayBuffer(); return {bytes:buf.byteLength, status:r.status, ce:r.headers.get('content-encoding')}; }
(async()=>{
  const base='products?select=id,slug,title,brand,category,price,original_price,tags,image_urls,created_at&status=eq.%D9%86%D8%B4%D8%B7&order=created_at.desc';
  console.log('all fields', await req(base));
  console.log('all with desc', await req('products?select=id,slug,title,brand,category,description,price,original_price,quantity,tags,image_urls,created_at&status=eq.%D9%86%D8%B4%D8%B7&order=created_at.desc'));
  console.log('first4', await req(base+'&limit=4'));
  console.log('orig not null', await req(base+'&original_price=not.is.null'));
  console.log('count', await req('products?select=id&status=eq.%D9%86%D8%B4%D8%B7'));
})();

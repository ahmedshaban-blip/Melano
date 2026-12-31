const fs = require('fs');
const env = Object.fromEntries(fs.readFileSync('.env','utf8').split(/\r?\n/).filter(l=>/^[A-Z0-9_]+=/.test(l)).map(l=>{const i=l.indexOf('=');return [l.slice(0,i), l.slice(i+1)]}));
const url = env.VITE_SUPABASE_URL; const key = env.VITE_SUPABASE_PUBLISHABLE_KEY;
async function req(path){ const r = await fetch(url+'/rest/v1/'+path,{headers:{apikey:key,Authorization:'Bearer '+key}}); const t=await r.text(); return {textBytes:t.length, status:r.status, ce:r.headers.get('content-encoding'), sample:t.slice(0,160)}; }
(async()=>{
  console.log('categories only', await req('products?select=category&status=eq.%D9%86%D8%B4%D8%B7'));
  console.log('id only', await req('products?select=id&status=eq.%D9%86%D8%B4%D8%B7'));
  console.log('sale minimal no image_urls', await req('products?select=id,slug,title,brand,category,price,original_price,tags,image_urls&status=eq.%D9%86%D8%B4%D8%B7&order=created_at.desc&limit=40'));
})();

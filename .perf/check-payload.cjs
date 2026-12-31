const fs = require('fs');
const env = Object.fromEntries(fs.readFileSync('.env','utf8').split(/\r?\n/).filter(l=>/^[A-Z0-9_]+=/.test(l)).map(l=>{const i=l.indexOf('=');return [l.slice(0,i), l.slice(i+1)]}));
const url = env.VITE_SUPABASE_URL; const key = env.VITE_SUPABASE_PUBLISHABLE_KEY;
async function size(path){ const r = await fetch(url+'/rest/v1/'+path,{headers:{apikey:key,Authorization:'Bearer '+key}}); const t=await r.text(); return {len:t.length, status:r.status, sample:r.status===200?t.slice(0,120):t.slice(0,200)}; }
(async()=>{
  console.log('all full', await size('products?select=id,slug,title,brand,category,description,price,original_price,quantity,tags,image_urls,created_at&status=eq.%D9%86%D8%B4%D8%B7&order=created_at.desc'));
  console.log('all no desc/qty', await size('products?select=id,slug,title,brand,category,price,original_price,tags,image_urls,created_at&status=eq.%D9%86%D8%B4%D8%B7&order=created_at.desc'));
  console.log('first 4', await size('products?select=id,slug,title,brand,category,price,original_price,tags,image_urls,created_at&status=eq.%D9%86%D8%B4%D8%B7&order=created_at.desc&limit=4'));
  console.log('categories all', await size('products?select=category&status=eq.%D9%86%D8%B4%D8%B7'));
  console.log('sale no desc qty', await size('products?select=id,slug,title,brand,category,price,original_price,tags,image_urls,created_at&status=eq.%D9%86%D8%B4%D8%B7&original_price=not.is.null&order=created_at.desc'));
})();

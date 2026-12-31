const fs = require('fs');
const env = Object.fromEntries(fs.readFileSync('.env','utf8').split(/\r?\n/).filter(l=>/^[A-Z0-9_]+=/.test(l)).map(l=>{const i=l.indexOf('=');return [l.slice(0,i), l.slice(i+1)]}));
const url = env.VITE_SUPABASE_URL; const key = env.VITE_SUPABASE_PUBLISHABLE_KEY;
(async()=>{ const r= await fetch(url+'/rest/v1/products?select=id,title,image_urls,created_at&status=eq.%D9%86%D8%B4%D8%B7&order=created_at.desc&limit=8',{headers:{apikey:key,Authorization:'Bearer '+key}}); const rows=await r.json(); for (const row of rows) console.log(row.id, JSON.stringify(row.image_urls)); })();

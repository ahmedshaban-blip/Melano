const fs=require('fs');
const env=Object.fromEntries(fs.readFileSync('.env','utf8').split(/\r?\n/).filter(l=>l&&!l.startsWith('#')&&l.includes('=')).map(l=>{const i=l.indexOf('=');return [l.slice(0,i).trim(), l.slice(i+1).trim()];}));
const url=env.VITE_SUPABASE_URL, key=env.VITE_SUPABASE_PUBLISHABLE_KEY;
(async()=>{
  for(const q of ['products?select=id,status,category,price,original_price,image_urls&limit=3','products?select=id,status&status=eq.%D9%86%D8%B4%D8%B7&limit=3','products?select=id,status&limit=3']){
    const res=await fetch(`${url}/rest/v1/${q}`, {headers:{apikey:key, Authorization:`Bearer ${key}`, Prefer:'count=exact'}});
    console.log(q.slice(0,60), res.status, res.headers.get('content-range'));
    const rows=await res.json(); console.log(Array.isArray(rows)? rows.length:rows, Array.isArray(rows)? rows.map(r=>({...r, image_urls: r.image_urls?.length})): '');
  }
})().catch(e=>console.log('ERR',e.message));

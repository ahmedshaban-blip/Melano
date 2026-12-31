const fs=require('fs');const https=require('https');
const env=Object.fromEntries(fs.readFileSync('.env','utf8').split(/\r?\n/).filter(l=>l&&!l.startsWith('#')&&l.includes('=')).map(l=>{const i=l.indexOf('=');return [l.slice(0,i).trim(), l.slice(i+1).trim()];}));
const active='\u0646\u0634\u0637';
function get(u){return new Promise(res=>{const req=https.get(u,{headers:{Accept:'image/avif,image/webp,image/*'}},r=>{let n=0;r.on('data',c=>{n+=c.length;if(n>800000)r.destroy();});r.on('end',()=>res([r.statusCode,n,r.headers['content-type']]));r.on('close',()=>res([r.statusCode,n,r.headers['content-type']]));});req.on('error',e=>res(['err']));req.setTimeout(15000,()=>{req.destroy();res(['timeout']);});});}
(async()=>{const url=env.VITE_SUPABASE_URL,key=env.VITE_SUPABASE_PUBLISHABLE_KEY;const res=await fetch(`${url}/rest/v1/products?select=id,image_urls&status=eq.${encodeURIComponent(active)}&order=created_at.desc`,{headers:{apikey:key,Authorization:`Bearer ${key}`}});const rows=await res.json();const urls=[...new Set(rows.flatMap(r=>r.image_urls||[]).filter(Boolean))];
const stuhm=urls.filter(u=>/stuhm\.com/.test(u)).slice(0,5);const noon=urls.filter(u=>/nooncdn/.test(u)).slice(0,4);
for(const u of stuhm){console.log('\nstuhm',u.slice(80,140));for(const w of [150,200,300,400,600,768,800]) console.log(w,await get(u.replace(/\.webp$/i,`-${w}x${w}.webp`)));}
for(const u of noon){console.log('\nnoon',u.slice(60,130));for(const w of [150,200,300,400,600,800]){const x=new URL(u);x.searchParams.set('width',w);x.searchParams.set('format','webp');console.log(w,await get(x.toString()));}}
})();

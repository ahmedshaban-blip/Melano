const fs=require('fs');const https=require('https');
const env=Object.fromEntries(fs.readFileSync('.env','utf8').split(/\r?\n/).filter(l=>l&&!l.startsWith('#')&&l.includes('=')).map(l=>{const i=l.indexOf('=');return [l.slice(0,i).trim(), l.slice(i+1).trim()];}));
const active='\u0646\u0634\u0637';
function get(u){return new Promise(res=>{const req=https.get(u,{headers:{Accept:'image/avif,image/webp,image/*'}},r=>{let n=0;r.on('data',c=>{n+=c.length;if(n>1500000)r.destroy();});r.on('end',()=>res([r.statusCode,n,r.headers['content-type']]));r.on('close',()=>res([r.statusCode,n,r.headers['content-type']]));});req.on('error',e=>res(['err',String(e)]));req.setTimeout(15000,()=>{req.destroy();res(['timeout']);});});}
(async()=>{const url=env.VITE_SUPABASE_URL,key=env.VITE_SUPABASE_PUBLISHABLE_KEY;const res=await fetch(`${url}/rest/v1/products?select=id,image_urls&status=eq.${encodeURIComponent(active)}&order=created_at.desc`,{headers:{apikey:key,Authorization:`Bearer ${key}`}});const rows=await res.json();const urls=rows.map(r=>r.image_urls?.[0]).filter(Boolean);
const pick=(re)=>urls.find(u=>re.test(u));
const samples=[
 ['stuhm',pick(/stuhm\.com/), (u,w)=>u.replace(/\.webp$/i,`-${w}x${w}.webp`)],
 ['alba',pick(/alba-egypt/), (u,w)=>{const x=new URL(u);x.searchParams.set('width',w);x.searchParams.set('format','webp');return x.toString();}],
 ['alba-noformat',pick(/alba-egypt/), (u,w)=>{const x=new URL(u);x.searchParams.set('width',w);return x.toString();}],
 ['noon',pick(/nooncdn/), (u,w)=>{const x=new URL(u);x.searchParams.set('width',w);x.searchParams.set('format','webp');return x.toString();}],
 ['drcosmo',pick(/drcosmo/), (u,w)=>u],
];
for(const [name,u,fn] of samples){console.log('\n'+name, u.slice(0,120));if(!u)continue;console.log('orig',await get(u));for(const w of [150,200,300,400,600,800,1200]) console.log(w,await get(fn(u,w)));}
})();

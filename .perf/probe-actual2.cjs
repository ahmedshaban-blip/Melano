const fs=require('fs');const https=require('https');
const env=Object.fromEntries(fs.readFileSync('.env','utf8').split(/\r?\n/).filter(l=>l&&!l.startsWith('#')&&l.includes('=')).map(l=>{const i=l.indexOf('=');return [l.slice(0,i).trim(), l.slice(i+1).trim()];}));
const active='\u0646\u0634\u0637';
function req(u,method='GET',max=0){return new Promise(res=>{const r0=https.request(u,{method,headers:{Accept:'image/avif,image/webp,image/*'}},r=>{let n=0;r.on('data',c=>{n+=c.length;if(max&&n>=max)r.destroy();});r.on('end',()=>res([r.statusCode,n,r.headers['content-type'],r.headers['content-length']]));r.on('close',()=>res([r.statusCode,n,r.headers['content-type'],r.headers['content-length']]));});r0.on('error',e=>res(['err',String(e)]));r0.setTimeout(12000,()=>{r0.destroy();res(['timeout']);});r0.end();});}
(async()=>{const url=env.VITE_SUPABASE_URL,key=env.VITE_SUPABASE_PUBLISHABLE_KEY;const res=await fetch(`${url}/rest/v1/products?select=id,image_urls&status=eq.${encodeURIComponent(active)}&order=created_at.desc`,{headers:{apikey:key,Authorization:`Bearer ${key}`}});const rows=await res.json();const byHost={};for(const r of rows){for(const u of (r.image_urls||[])){try{const h=new URL(u).hostname;byHost[h]=(byHost[h]||0)+1;}catch{}}}console.log(byHost);
const alba='https://www.alba-egypt.com/cdn/shop/files/offer-argento-night-cream-11offer-argento-night-cream-11my-store102ar0103night-cream-60-7212547.png?v=1782206659';
const ua=new URL(alba);for(const w of [300,400,600,800]){ua.searchParams.set('width',w);console.log('alba',w,await req(ua.toString(),'GET',200000));}ua.searchParams.set('format','webp');console.log('alba webp',await req(ua.toString(),'GET',200000));
const stuhm='https://stuhm.com/wp-content/uploads/2025/11/%D8%BA%D8%B3%D9%88%D9%84-%D9%85%D9%88%D9%8A%D8%B3%D8%AA-%D9%88%D8%A7%D9%86-%D8%A7%D9%84%D8%A7%D8%AE%D8%B6%D8%B1.webp';
for(const q of ['', '?width=400', '?w=400']){console.log('stuhm query',q,await req(stuhm+q,'GET',200000));}
console.log('stuhm 600',await req(stuhm.replace(/\.webp$/,'-600x600.webp'),'GET',200000));
// sample stuhm/azi hosts list
const sample=[];for(const r of rows){const u=r.image_urls?.[0];if(u&&/stuhm|azizonline/.test(u)){sample.push(u);if(sample.length>=12)break;}}
for(const u of sample){const host=new URL(u).hostname;const cand=host.includes('stuhm')?u.replace(/\.webp$/i,'-600x600.webp'):u.replace(/\.jpg$/i,'-600x600.jpg');const out=await req(cand,'HEAD');console.log('sample',host,cand===u?'same':out[0],out[2]);}
})();

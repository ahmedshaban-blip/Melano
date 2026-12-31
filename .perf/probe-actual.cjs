const fs=require('fs');const https=require('https');
const env=Object.fromEntries(fs.readFileSync('.env','utf8').split(/\r?\n/).filter(l=>l&&!l.startsWith('#')&&l.includes('=')).map(l=>{const i=l.indexOf('=');return [l.slice(0,i).trim(), l.slice(i+1).trim()];}));
const active='\u0646\u0634\u0637';
function get(u,accept){return new Promise(res=>{const req=https.get(u,{headers:accept?{Accept:accept}:{}},r=>{let n=0;r.on('data',c=>n+=c.length);r.on('end',()=>res([r.statusCode,n,r.headers['content-type']]));});req.on('error',e=>res(['err',String(e)]));req.setTimeout(15000,()=>{req.destroy();res(['timeout']);});});}
(async()=>{const url=env.VITE_SUPABASE_URL,key=env.VITE_SUPABASE_PUBLISHABLE_KEY;const res=await fetch(`${url}/rest/v1/products?select=id,category,price,original_price,image_urls&status=eq.${encodeURIComponent(active)}&order=created_at.desc`,{headers:{apikey:key,Authorization:`Bearer ${key}`}});const rows=await res.json();const urls=[...new Set(rows.slice(0,4).map(r=>r.image_urls?.[0]).filter(Boolean))];console.log('payload narrow4+image',JSON.stringify(rows).length);console.log(urls.join('\n'));
for(const u of urls){console.log('\nURL',u.slice(0,90));const host=new URL(u).hostname;
 if(host.includes('stuhm')){for(const w of [150,300,400,600,800]) console.log(' stuhm',w,await get(u.replace(/\.webp$/i,`-${w}x${w}.webp`)));}
 if(host.includes('alba')){for(const w of [300,400,600,800]) console.log(' alba',w,await get(u+`?width=${w}`));}
 if(host.includes('azizonline')){for(const s of ['-150x150','-225x225','-300x300','-350x350','-400x400','-500x500','-600x600','-720x720']){console.log(' azi',s,await get(u.replace(/\.jpg$/i,`${s}.jpg`)));} console.log(' azi accept webp',await get(u,'image/webp,image/*')); console.log(' azi query webp',await get(u+'?format=webp'));}
 if(host.includes('elghazawy')){console.log(' elg accept webp',await get(u,'image/webp,image/*'));console.log(' elg quality',await get(u+'?quality=60'));console.log(' elg transform',await get('https://elghazawy.b-cdn.net/270406/'+encodeURIComponent('x')+'.webp'));}
}
})();

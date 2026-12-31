const https = require('https');
function fetchBuf(url){ return new Promise((res,rej)=>{ https.get(url, r=>{ if(r.statusCode>=300&&r.statusCode<400){ fetchBuf(r.headers.location).then(res,rej); return;} const chunks=[]; r.on('data',c=>chunks.push(c)); r.on('end',()=>res({status:r.statusCode, headers:r.headers, buf:Buffer.concat(chunks)})); }).on('error',rej); }); }
function dims(buf, ct){
  if(ct.includes('jpeg')){ let i=2; while(i<buf.length){ if(buf[i]!==0xFF){i++;continue;} const m=buf[i+1]; if(m>=0xC0&&m<=0xCF&&m!==0xC4&&m!==0xC8&&m!==0xCC){ return {w:buf.readUInt16BE(i+7), h:buf.readUInt16BE(i+5)}; } const len=buf.readUInt16BE(i+2); i+=2+len; } }
  if(ct.includes('png')){ return {w:buf.readUInt32BE(16), h:buf.readUInt32BE(20)}; }
  if(ct.includes('webp')){ if(buf.toString('ascii',12,16)==='VP8X') return {w:1+buf.readUIntLE(24,3), h:1+buf.readUIntLE(27,3)}; if(buf.toString('ascii',12,16)==='VP8 ') return {w:buf.readUInt16LE(26)&0x3fff, h:buf.readUInt16LE(28)&0x3fff}; }
  return null;
}
const urls = [
 'https://azizonline.com/wp-content/uploads/2024/06/1717243816_599.jpg',
 'https://www.alba-egypt.com/cdn/shop/files/offer-argento-night-cream-11offer-argento-night-cream-11my-store102ar0103night-cream-60-7212547.png?v=1782206659',
 'https://f.nooncdn.com/p/pnsku/N52597290A/45/_/1792010355/945ad34e-aa8c-4c87-921c-3940b304b6e6.jpg?width=original'
];
(async()=>{
 for(const u of urls){
  const r=await fetchBuf(u); console.log('\n', u.slice(0,70), r.status, r.buf.length, r.headers['content-type'], dims(r.buf, r.headers['content-type']||''));
  if(u.includes('azizonline')){
    const d=dims(r.buf,'image/jpeg'); const base=u.replace(/\.jpg$/,'');
    for(const suffix of ['-300x300','-300x'+Math.round(300*d.h/d.w),'-400x'+Math.round(400*d.h/d.w),'-768x'+Math.round(768*d.h/d.w),'-1024x'+Math.round(1024*d.h/d.w)]){
      const rr=await fetchBuf(base+suffix+'.jpg').catch(e=>({status:'err'})); console.log(suffix, rr.status, rr.buf?.length);
    }
  }
  if(u.includes('alba')){
    for(const extra of ['&format=webp','&width=400&format=webp','&width=800&format=webp']){
      const rr=await fetchBuf(u+extra).catch(e=>({status:'err'})); console.log(extra, rr.status, rr.buf?.length, rr.headers?.['content-type']);
    }
  }
  if(u.includes('nooncdn')){
    for(const q of ['?width=400','?width=400&format=webp','?width=original&format=webp']){
      const base=u.split('?')[0]; const rr=await fetchBuf(base+q).catch(e=>({status:'err'})); console.log(q, rr.status, rr.buf?.length, rr.headers?.['content-type']);
    }
  }
 }
})();

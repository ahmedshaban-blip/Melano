const https=require('https');
function head(u){return new Promise(res=>{const req=https.get(u,r=>{let n=0;r.on('data',c=>n+=c.length);r.on('end',()=>res([r.statusCode,n,r.headers['content-type']]));});req.on('error',()=>res(['err']));req.setTimeout(15000,()=>{req.destroy();res(['timeout']);});});}
const stuhm='https://stuhm.com/wp-content/uploads/2024/10/51e6d65a-1e1a-4e55-a925-80bfb7b055cc.webp';
const alba='https://www.alba-egypt.com/cdn/shop/files/51e6d65a-1e1a-4e55-a925-80bfb7b055cc.png?v=1730000000';
const noon='https://f.nooncdn.com/p/pnsku/N70000001V/45_400x.jpg';
(async()=>{
 for(const w of [150,300,400,600,800]) console.log('stuhm',w,await head(stuhm.replace(/\.webp$/,`-${w}x${w}.webp`)));
 for(const w of [300,400,600,800]) console.log('alba',w,await head(alba+`?width=${w}`));
 for(const w of [300,400,600,800]) console.log('noon',w,await head(noon+`?width=${w}&format=webp`));
})();

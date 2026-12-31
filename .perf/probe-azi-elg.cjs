const https=require('https');
function head(u){return new Promise(res=>{https.get(u,r=>{r.resume();res(r.statusCode);}).on('error',()=>res('err'));});}
const azi='https://azizonline.com/wp-content/uploads/2024/06/1717243816_599.jpg';
const elg='https://elghazawy.b-cdn.net/270406/%D9%85%D8%AC%D9%85%D9%88%D8%B9%D8%A9-%D8%AD%D9%8A%D8%A7%D9%87-%D8%B3%D8%AA%D8%B1%D8%A7%D9%84%D9%8A%D9%86-%D8%BA%D8%B3%D9%88%D9%84-%D9%84%D9%84%D9%88%D8%AC%D9%87-%D9%88%D8%A7%D9%84%D8%AC%D8%B3%D9%85%2B-%D8%AD%D9%84%D9%8A%D8%A8-%D8%A7%D9%84%D9%85%D8%B1%D8%B7%D8%A8-%D9%84%D9%84%D8%AC%D8%B3%D9%85%2B--%D9%83%D8%B1%D9%8A%D9%85-%D9%84%D9%84%D9%8A%D8%AF%D9%8A%D9%86%2B-%D9%85%D8%B1%D8%B7%D8%A8-%D9%84%D9%84%D8%B4%D9%81%D8%A7%D9%87.webp';
(async()=>{
 for(const u of [azi+'?width=400',azi+'?w=400',azi.replace(/\.jpg$/,'-300x300.jpg'),azi.replace(/\.jpg$/,'-150x150.jpg'),azi.replace(/\.jpg$/,'-768x768.jpg'),azi.replace(/\.jpg$/,'-400x400.jpg'),azi.replace(/\.jpg$/,'-600x750.jpg')]) console.log(await head(u),u.slice(0,110));
 const base=elg.split('?')[0];
 for(const u of [base+'?width=400',base+'?w=400',base+'?width=400&format=webp',base+'?quality=70',base.replace(/\.webp$/,'_400.webp'),base.replace(/\.webp$/,'-400.webp')]) console.log(await head(u),u.slice(-70));
})();

const fs=require('fs'),path=require('path');
const styleDir='src/styles';
function imports(file){return [...fs.readFileSync(file,'utf8').matchAll(/@import\s+'\.\/([^']+)';/g)].map(m=>m[1]);}
function expand(file){const rel=path.relative(styleDir,file).replace(/\\/g,'/');if(/^(utilities|editorial-atelier)\/part-/.test(rel)) return [rel];const out=[];for(const imp of imports(file)){const p=path.join(path.dirname(file),imp);const r=path.relative(styleDir,p).replace(/\\/g,'/');if(/^(utilities|editorial-atelier)\/part-/.test(r)) out.push(r);else out.push(...expand(p));}return out;}
const orig=[...expand(path.join(styleDir,'utilities.css')),...expand(path.join(styleDir,'editorial-atelier.css'))];
const home=expand(path.join(styleDir,'storefront-home.css')).filter(f=>!/home-reveal/.test(f));
const extraU=expand(path.join(styleDir,'storefront-extra-utilities.css'));
const extraE=expand(path.join(styleDir,'storefront-extra-editorial.css'));
function parse(rel){const txt=fs.readFileSync(path.join(styleDir,rel),'utf8').replace(/\/\*[\s\S]*?\*\//g,'');const rules=[];let i=0;function skip(){while(i<txt.length&&/\s/.test(txt[i]))i++;}
function block(prefix){while(i<txt.length){skip();if(i>=txt.length)break;if(txt[i]==='}'){i++;return;}if(txt.startsWith('@media',i)||txt.startsWith('@supports',i)){const brace=txt.indexOf('{',i);const head=txt.slice(i,brace);i=brace+1;block(head);}else{const brace=txt.indexOf('{',i);if(brace<0)break;const sel=txt.slice(i,brace).trim();const end=txt.indexOf('}',brace);const body=txt.slice(brace+1,end);i=end+1;for(const part of body.split(';')){const c=part.indexOf(':');if(c>0){const prop=part.slice(0,c).trim();const val=part.slice(c+1).trim();if(prop)rules.push({sel:prefix?prefix+' '+sel:sel,prop,val});}}}}}block('');return rules;}
const parsed={};for(const r of new Set([...orig,...home,...extraU,...extraE]))parsed[r]=parse(r);
function checkOrder(name,order){const pos=new Map(order.map((r,i)=>[r,i]));const bySel=new Map();for(const rel of order){for(const x of parsed[rel]||[]){const key=x.sel+'|'+x.prop;if(!bySel.has(key))bySel.set(key,[]);bySel.get(key).push({rel,val:x.val});}}
let flips=[];for(const [key,list] of bySel){const uniq=new Map();for(const e of list){if(!uniq.has(e.rel))uniq.set(e.rel,new Set());uniq.get(e.rel).add(e.val);}const entries=[...uniq.entries()];if(entries.length<2)continue;for(let a=0;a<entries.length;a++)for(let b=a+1;b<entries.length;b++){const [ra,va]=entries[a],[rb,vb]=entries[b];let diff=false;for(const v of va)if(!vb.has(v))diff=true;for(const v of vb)if(!va.has(v))diff=true;if(!diff)continue;const oa=orig.indexOf(ra),ob=orig.indexOf(rb);if(oa<0||ob<0) continue;if((oa<ob)!==(pos.get(ra)<pos.get(rb)))flips.push({sel:key.split('|')[0],prop:key.split('|')[1],before:oa<ob?ra:rb,after:oa<ob?rb:ra});}}
console.log(name,'flipped conflicting selector/property pairs:',flips.length);for(const f of flips.slice(0,100))console.log(' ',f.prop,'|',f.sel,'| orig:',f.before,'->',f.after);}
checkOrder('HOME',home);
checkOrder('NONHOME',[...home,...extraU,...extraE]);
console.log('orig count',orig.length,'home count',home.length,'extraU',extraU.length,'extraE',extraE.length);

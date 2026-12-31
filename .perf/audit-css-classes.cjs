const fs=require('fs'),path=require('path');
const root='src';
function walk(d){let out=[];for(const f of fs.readdirSync(d)){const p=path.join(d,f);const s=fs.statSync(p);if(s.isDirectory())out=out.concat(walk(p));else if(/\.(jsx|js)$/.test(f)&&!/\.test\./.test(f))out.push(p);}return out;}
// Collect class names from files reachable/used by home/layout broadly
const files=walk(root).filter(f=>/storefront|layouts\\storefront|shared\\ui|components\\common|home|Cart|Auth|Toast/.test(f));
const classes=new Set();
for(const f of files){const txt=fs.readFileSync(f,'utf8');for(const m of txt.matchAll(/className=(?:"([^"]*)"|\{`([^`]*)`\}|\{[^}]*?'([^']*)'[^}]*\})/g)){const val=m[1]||m[2]||m[3]||'';val.replace(/\$\{[^}]*\}/g,' ').split(/\s+/).filter(Boolean).forEach(c=>{if(/^[a-zA-Z_-][\w-]*$/.test(c))classes.add(c);});}}
const cssFiles=[];function walkCss(d){for(const f of fs.readdirSync(d)){const p=path.join(d,f);const s=fs.statSync(p);if(s.isDirectory())walkCss(p);else if(f.endsWith('.css'))cssFiles.push(p);}}
walkCss('src/styles');
const allCss=cssFiles.filter(f=>!/storefront-(home|extra)/.test(f)&&!/\.test\./.test(f)).map(f=>fs.readFileSync(f,'utf8')).join('\n');
const homeCss=['src/styles/storefront-home.css'].map(f=>fs.readFileSync(f,'utf8')).join('\n');
const homeFiles=fs.readdirSync('src/styles/utilities').filter(f=>/^part-.*\.css$/.test(f)); // resolve imports in storefront-home
const homeSet=new Set();for(const m of homeCss.matchAll(/@import '\.\/([^']+)';/g)){homeSet.add(m[1]);}
let homeCssResolved='';for(const rel of homeSet){const p=path.join('src/styles',rel);if(fs.existsSync(p))homeCssResolved+=fs.readFileSync(p,'utf8')+'\n';}
const missing=[...classes].filter(c=>new RegExp('\\.'+c.replace(/[-/\\^$*+?.()|[\]{}]/g,'\\$&')+'(?![\\w-])').test(allCss)&&!new RegExp('\\.'+c.replace(/[-/\\^$*+?.()|[\]{}]/g,'\\$&')+'(?![\\w-])').test(homeCssResolved));
console.log('home classes total',classes.size,'missing in storefront-home:',missing.sort().join(', '));

const fs=require('fs'), path=require('path');
function walk(d, out=[]){ for(const e of fs.readdirSync(d,{withFileTypes:true})){ if(['node_modules','dist','.git','.perf'].includes(e.name)) continue; const p=path.join(d,e.name); if(e.isDirectory()) walk(p,out); else out.push(p);} return out;}
const files=walk('.');
for(const f of files){ if(!/\.(js|jsx|css)$/.test(f)) continue; const s=fs.readFileSync(f,'utf8'); const lines=s.split(/\r?\n/); lines.forEach((l,i)=>{ if(/import\s+['"][^'"]+\.css['"]|import\(['"][^'"]+\.css['"]\)/.test(l)) console.log(f.replace(/\\/g,'/')+':'+(i+1)+': '+l.trim()); }); }

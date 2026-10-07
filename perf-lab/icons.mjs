/* Extract every Material Symbols icon name the app renders, so the icon font can
 * be subset with Google Fonts' `icon_names=` parameter instead of shipping the
 * whole 1.1MB variable font.
 *
 * Also reports names that come from an expression rather than a literal, because
 * those cannot be discovered statically and must be added by hand.
 */
import fs from 'node:fs'
import path from 'node:path'

const ROOT = process.cwd()
const SRC = path.join(ROOT, 'src')

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name)
    if (e.isDirectory()) walk(p, out)
    else if (/\.(jsx?|tsx?)$/.test(e.name)) out.push(p)
  }
  return out
}

const files = walk(SRC)
const literals = new Set()
const dynamic = []

for (const file of files) {
  const text = fs.readFileSync(file, 'utf8')
  const lines = text.split('\n')
  lines.forEach((line, i) => {
    if (!line.includes('material-symbols-outlined')) return
    const rel = path.relative(ROOT, file) + ':' + (i + 1)
    // the icon name is either the child text of the span, or a className token
    const afterTag = line.split('material-symbols-outlined')[1] || ''
    const childMatch = />\s*([a-z][a-z0-9_]*)\s*</.exec(afterTag)
    if (childMatch) { literals.add(childMatch[1]); return }
    const classMatch = /material-symbols-outlined\s+([a-z][a-z0-9_]*)/.exec(line)
    if (classMatch) { literals.add(classMatch[1]); return }
    // multi-line: look at this line and the next two for the name
    const window = lines.slice(i, i + 3).join(' ')
    const m2 = /material-symbols-outlined[^>]*>\s*([a-z][a-z0-9_]*)\s*</.exec(window)
    if (m2) { literals.add(m2[1]); return }
    if (/\{[^}]*\}/.test(afterTag) || /icon/i.test(afterTag)) dynamic.push(rel + '  ' + line.trim().slice(0, 110))
    else dynamic.push(rel + '  ' + line.trim().slice(0, 110))
  })
}

const names = [...literals].sort()
console.log('literal icon names (' + names.length + '):')
console.log(names.join(','))
console.log('\nnot resolved statically (' + dynamic.length + '):')
for (const d of dynamic) console.log('  ' + d)

fs.writeFileSync(path.join(ROOT, 'perf-lab', 'out', 'icon-names.json'), JSON.stringify({ names, dynamic }, null, 2))

const url = 'https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,300..400,0..1,0&icon_names=' + names.join(',') + '&display=block'
console.log('\nurl length:', url.length)
fs.writeFileSync(path.join(ROOT, 'perf-lab', 'out', 'icon-names-url.txt'), url)

// verify the API accepts it, and how big the font becomes
const res = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0 (Linux; Android 12; Pixel 5) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Mobile Safari/537.36' } })
const css = await res.text()
console.log('\nCSS status:', res.status, '| bytes:', css.length)
const fontUrls = [...css.matchAll(/url\((https:[^)]+)\)/g)].map((m) => m[1])
console.log('font files referenced:', fontUrls.length)
let total = 0
for (const u of fontUrls) {
  const r2 = await fetch(u)
  const b = await r2.arrayBuffer()
  total += b.byteLength
  console.log('   ', (b.byteLength / 1024).toFixed(1).padStart(8), 'kB  status', r2.status)
}
console.log('TOTAL subset font bytes:', (total / 1024).toFixed(1), 'kB   (before: 1111.4 kB)')
console.log('\nfirst 600 chars of CSS:\n' + css.slice(0, 600))

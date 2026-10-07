/* Generates the Material Symbols icon-font subset used by the app.
 *
 * Why this exists
 * ---------------
 * The storefront requested `Material Symbols Outlined` as a full variable font
 * (all four axes, roughly 3,600 glyphs). Measured on the production build, that
 * file is **1111 kB — 70% of every font byte the Home page downloads**, and it
 * landed at ~4.2s because it is only requested once an icon is laid out.
 *
 * Google Fonts can subset the icon font with `icon_names=`. Scanning the source
 * for the names the app actually renders and passing them through takes the same
 * font to ~30 kB.
 *
 * The catch is that a subset renders an unknown name as literal text, so the
 * scan has to stay in sync with the source. That is why this is a script rather
 * than a hand-copied URL: re-run it after adding an icon.
 *
 *   node scripts/generate-icons.js
 *
 * The output is committed, so a build never needs the network. If the fetch
 * fails and a previous output exists, the previous output is kept and the script
 * exits 0 with a warning (a stale-but-valid subset is better than a broken
 * build); with no previous output it exits non-zero.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const SRC = path.join(ROOT, 'src')
const OUT_CSS = path.join(SRC, 'styles', 'material-symbols-subset.css')
const OUT_MANIFEST = path.join(SRC, 'styles', 'material-symbols-subset.json')

/* Icon names that reach the markup through an expression and therefore cannot be
 * found by scanning text nodes. Each entry says where it comes from.
 *
 * InventoryTable.jsx:101,111,126 -> the reset/reapply/delete spinners
 * CartPage.jsx:9                 -> the accepted payment methods
 * ConfirmModal.jsx:87            -> the `icon` prop, defaulting to help_outline
 * TrendIndicator.jsx:4           -> nested ternary in plain JS (`direction`
 *                                maps to arrow_upward/arrow_downward); the
 *                                scanner only reads JSX-adjacent text.
 */
const EXTRA_NAMES = [
  'hourglass_empty', // InventoryTable spinners
  'redo', // InventoryTable reapply
  'credit_card', // CartPage payment methods
  'account_balance_wallet', // CartPage payment methods
  'contactless', // CartPage payment methods
  'help_outline', // ConfirmModal default icon
  'arrow_upward', // TrendIndicator up trend
  'arrow_downward', // TrendIndicator down trend
]

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) walk(full, out)
    else if (/\.jsx?$/.test(entry.name) && !/\.test\.jsx?$/.test(entry.name)) out.push(full)
  }
  return out
}

/** Every icon name the source can render.
 *
 * The scan anchors at each `material-symbols-outlined` / `<Icon` usage and
 * reads a window after it, because names frequently arrive in forms a
 * same-line regex cannot see:
 * - element text on a following line (`<span ...>\n  name\n</span>`),
 * - inside a JSX expression (`<Icon>{c ? 'a' : 'b'}</Icon>`, ternaries),
 * - unquoted (`<Icon>lock</Icon>`).
 * Quoted tokens are only read from single-brace `{...}` groups after
 * stripping `style={{...}}` objects, so e.g. `display: 'block'` is never
 * mistaken for an icon (Google rejects unknown icon_names with HTTP 400).
 */
export function collectIconNames() {
  const found = new Map() // name -> first file:line that uses it
  const remember = (name, where) => {
    if (!/^[a-z][a-z0-9_]*$/.test(name)) return
    if (!found.has(name)) found.set(name, where)
  }

  for (const file of walk(SRC)) {
    const rel = path.relative(ROOT, file)
    const text = fs.readFileSync(file, 'utf8')

    for (const lineMatch of text.split('\n').entries()) {
      const [index, line] = lineMatch
      const where = `${rel}:${index + 1}`

      // `icon: 'name'`, `icon={'name'}`, `icon="name"` props anywhere.
      for (const m of line.matchAll(/\bicon\s*[:=]\s*\{?\s*['"]([a-z][a-z0-9_]*)['"]\}?/g)) {
        remember(m[1], where)
      }
    }

    for (const m of text.matchAll(/material-symbols-outlined|<Icon(?=[\s>])/g)) {
      const line = text.slice(0, m.index).split('\n').length
      const where = `${rel}:${line}`
      const window = text.slice(m.index, m.index + 800)

      // Bare element text: `>name<` (span may carry style/aria attrs).
      const bare = />\s*([a-z][a-z0-9_]*)\s*</.exec(window)
      if (bare) remember(bare[1], where)

      // Quoted names inside single-brace JSX expressions.
      const noStyle = window.replace(/\{\{[\s\S]*?\}\}/g, '')
      const expr = />\s*\{([^{}]*)\}/.exec(noStyle)
      if (expr) {
        for (const q of expr[1].matchAll(/['"]([a-z][a-z0-9_]*)['"]/g)) remember(q[1], where)
      }

      // `className="material-symbols-outlined name"` token form.
      const token = /material-symbols-outlined\s+([a-z][a-z0-9_]*)/.exec(window.slice(0, 120))
      if (token) remember(token[1], where)
    }
  }

  for (const name of EXTRA_NAMES) remember(name, 'scripts/generate-icons.js (EXTRA_NAMES)')
  return found
}

const names = [...collectIconNames().keys()].sort()
if (!names.length) {
  console.error('generate-icons: found no icon names; refusing to write an empty subset')
  process.exit(1)
}

const url = 'https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,300..400,0..1,0'
  + '&icon_names=' + names.join(',')
  // `swap`, not `block`: base.css already hides icon glyphs until the font is
  // ready (`html.material-symbols-pending .material-symbols-outlined`), so the
  // font must never block text rendering on top of that.
  + '&display=swap'

const header = `/* GENERATED by scripts/generate-icons.js — do not edit by hand.
 *
 * A Google-hosted subset of Material Symbols Outlined containing exactly the
 * ${names.length} icons this app renders. The full variable font is ~1111 kB;
 * this subset is ~30 kB. Re-run the script after adding an icon name anywhere in
 * src/, then commit the result.
 *
 * Loaded from main.jsx so it is bundled into the render-blocking stylesheet,
 * which puts the @font-face in the CSSOM before the inline ready-check in
 * index.html calls document.fonts.load().
 */
`

async function main() {
  let css
  try {
    const res = await fetch(url, {
      headers: { 'user-agent': 'Mozilla/5.0 (Linux; Android 12; Pixel 5) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Mobile Safari/537.36' },
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    css = await res.text()
    if (!css.includes('@font-face')) throw new Error('response contained no @font-face')
  } catch (error) {
    const previousExists = fs.existsSync(OUT_CSS)
    console.warn(`generate-icons: could not fetch the subset (${error.message})`)
    if (previousExists) {
      console.warn('generate-icons: keeping the existing committed subset')
      process.exit(0)
    }
    console.error('generate-icons: no committed subset to fall back to; failing the build')
    process.exit(1)
  }

  // Only the @font-face rules are kept: base.css stays the single source of
  // truth for the `.material-symbols-outlined` class itself.
  const fontFaceBlocks = css.match(/@font-face\s*\{[^}]*\}/g) || []
  if (!fontFaceBlocks.length) {
    console.error('generate-icons: response contained no @font-face block')
    process.exit(1)
  }

  // Self-host the subset: download the woff2 and point the @font-face at
  // /fonts/ so the icons come from the app's own origin (no third-party
  // connection on the first screen) and get the same immutable caching.
  const fontDir = path.join(ROOT, 'public', 'fonts')
  fs.mkdirSync(fontDir, { recursive: true })
  const localBlocks = []
  for (const [index, block] of fontFaceBlocks.entries()) {
    const remote = /url\(([^)]+)\)/.exec(block)?.[1]
    if (!remote) {
      localBlocks.push(block)
      continue
    }
    const fileName = `material-symbols-subset${index ? `-${index}` : ''}.woff2`
    const fontRes = await fetch(remote.replace(/^['"]|['"]$/g, ''))
    if (!fontRes.ok) throw new Error(`font HTTP ${fontRes.status}`)
    fs.writeFileSync(path.join(fontDir, fileName), Buffer.from(await fontRes.arrayBuffer()))
    localBlocks.push(block.replace(/url\([^)]+\)/, `url('/fonts/${fileName}')`))
  }

  fs.writeFileSync(OUT_CSS, header.replace('A Google-hosted subset', 'A self-hosted subset') + localBlocks.join('\n\n') + '\n')
  fs.writeFileSync(OUT_MANIFEST, JSON.stringify({ generatedFrom: url, iconCount: names.length, iconNames: names }, null, 2) + '\n')
  console.log(`generate-icons: wrote ${path.relative(ROOT, OUT_CSS)} (${names.length} icons, ${(fontFaceBlocks.join('').length / 1024).toFixed(1)} kB of CSS)`)
}

const isMainModule = process.argv[1]
  && import.meta.url === (await import('node:url')).pathToFileURL(process.argv[1]).href
// Importing this module (e.g. from the regression test) must never trigger a
// fetch + rewrite; generation only runs as `node scripts/generate-icons.js`.
if (isMainModule) await main()

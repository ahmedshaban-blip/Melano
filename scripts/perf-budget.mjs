// Perf/size gate (CI + `npm run build`). Fails when the eager payload regresses
// past the budgets measured after the CSS split (baseline cold2/warm2 in
// .perf/). Eager = what dist/index.html loads before any route chunk: the
// stylesheet links and the entry script graph. Budgets are gzipped bytes.
import { gzipSync } from 'node:zlib'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const dist = fileURLToPath(new URL('../dist', import.meta.url))
const index = readFileSync(join(dist, 'index.html'), 'utf8')

const assetDir = join(dist, 'assets')
const assets = new Map(readdirSync(assetDir).map((name) => [name, gzipSync(readFileSync(join(assetDir, name))).length]))

const gz = (file) => {
  const size = assets.get(file)
  if (size === undefined) throw new Error(`Missing dist asset: ${file}`)
  return size
}

const eagerCss = [...index.matchAll(/<link[^>]+rel="stylesheet"[^>]+href="\/assets\/([^"]+)"/g)]
  .map((m) => gz(m[1]))
  .reduce((a, b) => a + b, 0)

// The entry chunk plus everything it statically imports lands in the module
// graph without a dynamic boundary; Vite emits those as modulepreload links,
// so anything not referenced from index.html is lazy.
const eagerJs = [...index.matchAll(/<(?:script[^>]+src|link[^>]+rel="modulepreload"[^>]+href)="\/assets\/([^"]+)"/g)]
  .map((m) => gz(m[1]))
  .reduce((a, b) => a + b, 0)

const BUDGETS = { eagerCss: 40 * 1024, eagerJs: 260 * 1024 }
const kb = (n) => `${(n / 1024).toFixed(1)}KB gz`

console.log(`eager CSS: ${kb(eagerCss)} (budget ${kb(BUDGETS.eagerCss)})`)
console.log(`eager JS:  ${kb(eagerJs)} (budget ${kb(BUDGETS.eagerJs)})`)

let failed = false
if (eagerCss > BUDGETS.eagerCss) { console.error(`FAIL: eager CSS over budget`); failed = true }
if (eagerJs > BUDGETS.eagerJs) { console.error(`FAIL: eager JS over budget`); failed = true }
if (failed) process.exit(1)

import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { slugifyProductTitle, fallbackProductSlug } from '../src/shared/utils/productSlug.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const rootDir = path.resolve(__dirname, '..')

// One-off helper: reads every product title and writes the slug migration
// (column + unique index + backfill UPDATE). Run: node scripts/build-slug-backfill.mjs

function loadEnv() {
  for (const file of ['.env', '.env.local']) {
    const envPath = path.resolve(rootDir, file)
    if (!fs.existsSync(envPath)) continue
    fs.readFileSync(envPath, 'utf8').split(/\r?\n/).forEach(line => {
      if (line.trim().startsWith('#') || !line.trim()) return
      const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/)
      if (match) process.env[match[1]] = (match[2] || '').replace(/^["']|["']$/g, '').trim()
    })
  }
}

async function run() {
  loadEnv()
  const supabaseUrl = process.env.VITE_SUPABASE_URL
  const supabaseKey = process.env.VITE_SUPABASE_PUBLISHABLE_KEY
  if (!supabaseUrl || !supabaseKey) throw new Error('Missing Supabase env credentials.')

  const response = await fetch(`${supabaseUrl}/rest/v1/products?select=id,title&order=created_at`, {
    headers: { 'apikey': supabaseKey, 'Authorization': `Bearer ${supabaseKey}` },
  })
  if (!response.ok) throw new Error(`Fetch failed: ${response.status}`)
  const products = await response.json()
  console.log(`Fetched ${products.length} products.`)

  const used = new Set()
  const rows = products.map(product => {
    const base = slugifyProductTitle(product.title) || fallbackProductSlug(product.id)
    let slug = base
    let n = 2
    while (used.has(slug)) slug = `${base}-${n++}`
    used.add(slug)
    return [product.id, slug]
  })

  const values = rows.map(([id, slug]) => `  ('${id}', '${slug}')`).join(',\n')
  const sql = `-- Product URL slugs for SEO-friendly /product/<slug> links.
-- Slugs are generated from titles (Arabic letters/digits kept, diacritics
-- stripped, non-alphanumeric runs collapsed to '-'), deduped with a numeric
-- suffix on collision. Legacy id URLs keep resolving and canonicalize here.

alter table public.products add column if not exists slug text;

create unique index if not exists products_slug_key on public.products (slug);

update public.products as p set slug = v.slug
from (values
${values}
) as v(id, slug)
where p.id = v.id::uuid;
`

  const migrationPath = path.resolve(rootDir, 'supabase/migrations/20261127130000_add_product_slug_with_backfill.sql')
  fs.writeFileSync(migrationPath, sql, 'utf8')
  console.log(`Wrote ${migrationPath} (${rows.length} slug rows).`)
}

run().catch(err => { console.error(err); process.exit(1) })

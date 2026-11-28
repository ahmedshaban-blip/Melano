import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const rootDir = path.resolve(__dirname, '..')

// Helper to manually load .env / .env.local
function loadEnv() {
  const envFiles = ['.env', '.env.local']
  for (const file of envFiles) {
    const envPath = path.resolve(rootDir, file)
    if (fs.existsSync(envPath)) {
      const content = fs.readFileSync(envPath, 'utf8')
      content.split(/\r?\n/).forEach(line => {
        // Skip comments and empty lines
        if (line.trim().startsWith('#') || !line.trim()) return
        const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/)
        if (match) {
          const key = match[1]
          let value = match[2] || ''
          // Remove wrapping quotes
          if (value.startsWith('"') && value.endsWith('"')) {
            value = value.substring(1, value.length - 1)
          } else if (value.startsWith("'") && value.endsWith("'")) {
            value = value.substring(1, value.length - 1)
          }
          process.env[key] = value.trim()
        }
      })
    }
  }
}

async function run() {
  loadEnv()

  const supabaseUrl = process.env.VITE_SUPABASE_URL
  const supabaseKey = process.env.VITE_SUPABASE_PUBLISHABLE_KEY
  const siteUrl = process.env.VITE_SITE_URL || 'https://melano.store'
  const today = new Date().toISOString().split('T')[0]

  const staticRoutes = [
    { path: '', changefreq: 'daily', priority: '1.0' },
    { path: '/collection', changefreq: 'daily', priority: '0.8' },
    { path: '/offers', changefreq: 'daily', priority: '0.8' },
    { path: '/categories', changefreq: 'weekly', priority: '0.6' },
    { path: '/brands', changefreq: 'weekly', priority: '0.6' },
    { path: '/privacy-policy', changefreq: 'monthly', priority: '0.4' },
    { path: '/terms', changefreq: 'monthly', priority: '0.4' },
  ]

  let dynamicRoutes = []

  if (supabaseUrl && supabaseKey) {
    console.log('🔄 Fetching active products from Supabase to generate dynamic routes...')
    try {
      const response = await fetch(`${supabaseUrl}/rest/v1/products?select=id,slug,updated_at&status=eq.نشط`, {
        headers: {
          'apikey': supabaseKey,
          'Authorization': `Bearer ${supabaseKey}`
        }
      })

      if (response.ok) {
        const products = await response.json()
        console.log(`✅ Fetched ${products.length} active products.`)
        dynamicRoutes = products.map(product => {
          const lastModDate = product.updated_at ? product.updated_at.split('T')[0] : today
          // Slug URLs (Arabic kept readable in browsers) are percent-encoded
          // here — sitemap <loc> values must stay ASCII/escaped for crawlers.
          return {
            path: `/product/${encodeURIComponent(product.slug || product.id)}`,
            lastmod: lastModDate,
            changefreq: 'weekly',
            priority: '0.7'
          }
        })
      } else {
        console.warn(`⚠️ Failed to fetch products from Supabase. Status: ${response.status}. Static sitemap only.`)
      }
    } catch (err) {
      console.warn('⚠️ Error calling Supabase. Generating static sitemap only:', err.message)
    }
  } else {
    console.log('⚠️ Supabase credentials not found in env. Generating static sitemap only.')
  }

  // Build the XML
  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n'
  xml += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'

  // Add static routes
  for (const route of staticRoutes) {
    xml += '  <url>\n'
    xml += `     <loc>${siteUrl}${route.path}</loc>\n`
    xml += `     <lastmod>${today}</lastmod>\n`
    xml += `     <changefreq>${route.changefreq}</changefreq>\n`
    xml += `     <priority>${route.priority}</priority>\n`
    xml += '  </url>\n'
  }

  // Add dynamic routes
  for (const route of dynamicRoutes) {
    xml += '  <url>\n'
    xml += `     <loc>${siteUrl}${route.path}</loc>\n`
    xml += `     <lastmod>${route.lastmod}</lastmod>\n`
    xml += `     <changefreq>${route.changefreq}</changefreq>\n`
    xml += `     <priority>${route.priority}</priority>\n`
    xml += '  </url>\n'
  }

  xml += '</urlset>\n'

  // Write to public/
  const publicDir = path.resolve(rootDir, 'public')
  if (!fs.existsSync(publicDir)) {
    fs.mkdirSync(publicDir, { recursive: true })
  }
  const publicSitemapPath = path.resolve(publicDir, 'sitemap.xml')
  fs.writeFileSync(publicSitemapPath, xml, 'utf8')
  console.log(`🚀 Sitemap successfully written to ${publicSitemapPath}`)

  // Write to dist/ if it exists
  const distDir = path.resolve(rootDir, 'dist')
  if (fs.existsSync(distDir)) {
    const distSitemapPath = path.resolve(distDir, 'sitemap.xml')
    fs.writeFileSync(distSitemapPath, xml, 'utf8')
    console.log(`🚀 Sitemap successfully copied to ${distSitemapPath}`)
  }
}

run()

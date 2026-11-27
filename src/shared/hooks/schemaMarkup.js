import { SITE_URL } from '../constants/site.js'

export { breadcrumbSchema, productSchema } from './schemaProduct.js'

const SCHEMA_ID = 'melano-json-ld'

/**
 * Upsert a single <script type="application/ld+json"> block for the current
 * page. Google reads structured data from the rendered DOM, so a React-managed
 * tag behaves exactly like a server-rendered one on an SPA. Only one block is
 * kept at a time — each navigation replaces it, so a Product graph can never
 * leak onto the next page.
 */
export function applyStructuredData(graph) {
  let script = document.getElementById(SCHEMA_ID)
  if (!graph) {
    if (script) script.remove()
    return
  }
  if (!script) {
    script = document.createElement('script')
    script.type = 'application/ld+json'
    script.id = SCHEMA_ID
    document.head.appendChild(script)
  }
  script.textContent = JSON.stringify(graph)
}

// "متجر ميلانو" — the brand entity referenced by the storefront graph.
export function organizationSchema() {
  return {
    '@type': 'Organization',
    '@id': `${SITE_URL}/#organization`,
    name: 'ميلانو لمستحضرات التجميل',
    url: SITE_URL,
    logo: `${SITE_URL}/icon-512.png`,
    image: `${SITE_URL}/favicon.png`,
  }
}

// WebSite + SearchAction exposes the site search box to Google.
export function webSiteSchema() {
  return {
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    url: SITE_URL,
    name: 'ميلانو لمستحضرات التجميل',
    inLanguage: 'ar',
    publisher: { '@id': `${SITE_URL}/#organization` },
    potentialAction: {
      '@type': 'SearchAction',
      target: { '@type': 'EntryPoint', urlTemplate: `${SITE_URL}/search?q={search_term_string}` },
      'query-input': 'required name=search_term_string',
    },
  }
}

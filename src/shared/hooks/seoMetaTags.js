export const BASE_TITLE = 'ميلانو لمستحضرات التجميل'

/**
 * Upsert — or remove, when the content is nullish — a meta tag selected by its
 * `name` (default) or `property` attribute. Central to every tag managed below.
 */
export function updateMetaTag(attributeValue, contentValue, contentAttrName = 'name') {
    if (contentValue === undefined || contentValue === null) {
        const existing = document.querySelector(`meta[${contentAttrName}="${attributeValue}"]`)
        if (existing) {
            existing.remove()
        }
        return
    }

    let element = document.querySelector(`meta[${contentAttrName}="${attributeValue}"]`)
    if (!element) {
        element = document.createElement('meta')
        element.setAttribute(contentAttrName, attributeValue)
        document.head.appendChild(element)
    }
    element.setAttribute('content', contentValue)
}

// Upsert, or remove, the canonical <link rel="canonical">.
export function updateCanonicalLink(canonicalUrl) {
    let canonicalLink = document.querySelector('link[rel="canonical"]')
    if (canonicalUrl) {
        if (!canonicalLink) {
            canonicalLink = document.createElement('link')
            canonicalLink.setAttribute('rel', 'canonical')
            document.head.appendChild(canonicalLink)
        }
        canonicalLink.setAttribute('href', canonicalUrl)
    } else if (canonicalLink) {
        canonicalLink.remove()
    }
}

/**
 * Applies every page-level technical SEO tag for one navigation, in the order
 * the storefront has always used them:
 *   2. description + social descriptions
 *   3. title social tags
 *   4. Open Graph type / Twitter card
 *   5. image social tags
 *   6. canonical URL
 *   7. robots indexing
 */
export function applySeoMetaTags({ fullTitle, description, canonicalUrl, ogType, ogImage, noindex }) {
    updateMetaTag('description', description)
    updateMetaTag('og:description', description, 'property')
    updateMetaTag('twitter:description', description)

    updateMetaTag('og:title', fullTitle, 'property')
    updateMetaTag('twitter:title', fullTitle)

    updateMetaTag('og:type', ogType, 'property')
    updateMetaTag('twitter:card', ogImage ? 'summary_large_image' : 'summary')

    updateMetaTag('og:image', ogImage, 'property')
    updateMetaTag('twitter:image', ogImage)

    updateCanonicalLink(canonicalUrl)

    if (noindex) {
        updateMetaTag('robots', 'noindex, nofollow')
    } else {
        updateMetaTag('robots', 'index, follow')
    }
}

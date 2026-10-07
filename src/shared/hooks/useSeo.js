import { useEffect } from 'react'

/**
 * Custom hook to dynamically manage page-level technical SEO metadata.
 * Useful for single page applications to update tags for search engine bots.
 * 
 * @param {Object} seoOptions
 * @param {string} [seoOptions.title] - The page title.
 * @param {string} [seoOptions.description] - The meta description.
 * @param {string} [seoOptions.canonicalUrl] - The canonical link URL.
 * @param {string} [seoOptions.ogType] - Open Graph type (e.g. 'website', 'product').
 * @param {string} [seoOptions.ogImage] - Open Graph image URL.
 * @param {boolean} [seoOptions.noindex] - Whether to set robots noindex/nofollow.
 */
export function useSeo({
  title,
  description,
  canonicalUrl,
  ogType = 'website',
  ogImage,
  noindex = false,
}) {
  useEffect(() => {
    // 1. Manage Document Title
    const baseTitle = 'ميلانو لمستحضرات التجميل'
    const fullTitle = title ? `${title} | ${baseTitle}` : baseTitle
    document.title = fullTitle

    // Helper to upsert meta tags
    const updateMetaTag = (attributeValue, contentValue, contentAttrName = 'name') => {
      if (contentValue === undefined || contentValue === null) {
        // If content is null/undefined, clean up any existing tag of this type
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

    // 2. Manage Page Description (Description & Social tags)
    updateMetaTag('description', description)
    updateMetaTag('og:description', description, 'property')
    updateMetaTag('twitter:description', description)

    // 3. Manage Title Social Tags
    updateMetaTag('og:title', fullTitle, 'property')
    updateMetaTag('twitter:title', fullTitle)

    // 4. Manage Open Graph Type & Twitter Card
    updateMetaTag('og:type', ogType, 'property')
    updateMetaTag('twitter:card', ogImage ? 'summary_large_image' : 'summary')

    // 5. Manage Image Social Tags
    updateMetaTag('og:image', ogImage, 'property')
    updateMetaTag('twitter:image', ogImage)

    // 6. Manage Canonical URL
    let canonicalLink = document.querySelector('link[rel="canonical"]')
    if (canonicalUrl) {
      if (!canonicalLink) {
        canonicalLink = document.createElement('link')
        canonicalLink.setAttribute('rel', 'canonical')
        document.head.appendChild(canonicalLink)
      }
      canonicalLink.setAttribute('href', canonicalUrl)
    } else {
      if (canonicalLink) {
        canonicalLink.remove()
      }
    }

    // 7. Manage Robots Indexing
    if (noindex) {
      updateMetaTag('robots', 'noindex, nofollow')
    } else {
      updateMetaTag('robots', 'index, follow')
    }

    // Optional clean up
    return () => {
      // If we are unmounting, we don't necessarily have to strip all tags immediately
      // because the next page will mount and immediately run its own useSeo useEffect.
      // However, resetting noindex on transition is good to prevent leakage.
      if (noindex) {
        updateMetaTag('robots', 'index, follow')
      }
    }
  }, [title, description, canonicalUrl, ogType, ogImage, noindex])
}

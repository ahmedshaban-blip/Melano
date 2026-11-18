import { useEffect } from 'react'
import { BASE_TITLE, applySeoMetaTags, updateMetaTag } from './seoMetaTags.js'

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
    const fullTitle = title ? `${title} | ${BASE_TITLE}` : BASE_TITLE
    document.title = fullTitle

    applySeoMetaTags({ fullTitle, description, canonicalUrl, ogType, ogImage, noindex })

    // Optional clean up. Tags are not all stripped on unmount (the next page
    // mounts and immediately runs its own useSeo), but noindex is reset so it
    // cannot leak across a transition.
    return () => {
      if (noindex) {
        updateMetaTag('robots', 'index, follow')
      }
    }
  }, [title, description, canonicalUrl, ogType, ogImage, noindex])
}

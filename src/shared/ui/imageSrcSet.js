// Builds responsive `srcset` candidates for the two image hosts that can
// actually downscale on request. Every other catalog host (media.zid.store,
// gstatic, i.ebayimg.com, WordPress sites, ...) silently ignores width params
// — verified with HEAD requests returning byte-identical bodies — so asking
// them for three sizes would only fragment the cache without saving a byte.
// Those return `undefined` and the img keeps a single `src`.

const SUPABASE_PUBLIC_SEGMENT = '/storage/v1/object/public/'
const SUPABASE_RENDER_SEGMENT = '/storage/v1/render/image/public/'
const SHOPIFY_CDN_SEGMENT = '/cdn/shop/'

export const DEFAULT_IMAGE_WIDTHS = [400, 800, 1200]

/**
 * Appends a `width` query parameter, preserving any existing query string.
 * @param {string} url
 * @param {number} width
 * @returns {string}
 */
function withWidth(url, width) {
  const separator = url.includes('?') ? '&' : '?'
  return `${url}${separator}width=${width}`
}

/**
 * @param {unknown} widths
 * @returns {number[]} Positive, de-duplicated integer widths in their original order.
 */
function normalizeWidths(widths) {
  if (!Array.isArray(widths)) return []
  const seen = new Set()
  return widths.filter((width) => {
    if (!Number.isInteger(width) || width <= 0 || seen.has(width)) return false
    seen.add(width)
    return true
  })
}

/**
 * Derives a `srcset` for hosts with server-side resizing.
 *
 * Supabase Storage public object URLs are rewritten onto the live image
 * transform endpoint (`/storage/v1/render/image/public/...`); Shopify's
 * `/cdn/shop/` URLs accept the same `width` parameter directly.
 *
 * @param {string} url Absolute `http(s)` image URL.
 * @param {number[]} [widths] Candidate widths, defaults to `[400, 800, 1200]`.
 * @returns {string|undefined} `srcset` value, or `undefined` when the URL
 *   cannot be resized (or already carries a `width` of its own).
 */
export function buildImageSrcSet(url, widths = DEFAULT_IMAGE_WIDTHS) {
  if (typeof url !== 'string') return undefined

  const trimmed = url.trim()
  // Relative/local assets, inline data, and blob URLs are served as-is.
  if (!/^https?:\/\//i.test(trimmed)) return undefined
  // The caller already sized this URL; a second `width` would be ambiguous.
  if (/[?&]width=\d+/.test(trimmed)) return undefined

  const candidates = normalizeWidths(widths)
  if (candidates.length === 0) return undefined

  const publicIndex = trimmed.indexOf(SUPABASE_PUBLIC_SEGMENT)
  let base

  if (publicIndex !== -1) {
    base = `${trimmed.slice(0, publicIndex)}${SUPABASE_RENDER_SEGMENT}${trimmed.slice(
      publicIndex + SUPABASE_PUBLIC_SEGMENT.length,
    )}`
  } else if (trimmed.includes(SHOPIFY_CDN_SEGMENT)) {
    base = trimmed
  } else {
    return undefined
  }

  return candidates.map((width) => `${withWidth(base, width)} ${width}w`).join(', ')
}

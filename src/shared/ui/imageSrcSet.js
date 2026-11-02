import { DEFAULT_IMAGE_QUALITY, optimizeImageUrl } from '../utils/imageOptimizer.js'

export const DEFAULT_IMAGE_WIDTHS = [400, 800, 1200]

function normalizeImageWidths(widths) {
  if (!Array.isArray(widths)) return []
  const seen = new Set()
  return widths.filter((width) => {
    if (!Number.isInteger(width) || width <= 0 || seen.has(width)) return false
    seen.add(width)
    return true
  })
}

/**
 * Derives wsrv.nl `srcset` candidates for a remote raster source.
 *
 * @param {string} url Absolute `http(s)` image URL.
 * @param {number[]} [widths] Candidate widths, defaults to `[400, 800, 1200]`.
 * @returns {string|undefined} `srcset` value, or `undefined` when the URL
 *   is local, inline, SVG, malformed, or already proxied.
 */
export function buildImageSrcSet(url, widths = DEFAULT_IMAGE_WIDTHS, quality = DEFAULT_IMAGE_QUALITY) {
  if (typeof url !== 'string') return undefined

  const trimmed = url.trim()
  const candidates = normalizeImageWidths(widths)
  if (candidates.length === 0) return undefined
  const firstCandidate = optimizeImageUrl(trimmed, { width: candidates[0], quality })
  if (!firstCandidate || firstCandidate === trimmed) return undefined

  return candidates
    .map((width) => `${optimizeImageUrl(trimmed, { width, quality })} ${width}w`)
    .join(', ')
}

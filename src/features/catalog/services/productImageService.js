import { fallbackProductImageUrl } from './productImageConstants.js'

export { productImagesBucket, fallbackProductImageUrl } from './productImageConstants.js'

/**
 * `<img onError>` handler that swaps a broken image for the bundled
 * unavailable-product placeholder (once per element).
 * @param {import('react').SyntheticEvent<HTMLImageElement>} event
 * @returns {void}
 */
export function handleProductImageError(event) {
    const fallback = fallbackProductImageUrl
    const target = event?.currentTarget
    if (!target || target.src?.endsWith(fallback) || target.dataset.melanoFallback === 'true') return
    target.dataset.melanoFallback = 'true'
    target.src = fallback
}

/**
 * @returns {string} Public URL of the unavailable-product placeholder.
 */
export function productImageUrlFallback() {
    return fallbackProductImageUrl
}

export { fetchProductImageUrlMap } from './productImageBatch.js'
export { uploadedProductImageUrl } from './productImageUpload.js'

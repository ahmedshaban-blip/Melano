import { supabase } from '../../../lib/supabaseClient.js'
import { productImageFallbackUrl } from '../../../shared/utils/productImageFallback.js'

export const productImagesBucket = 'product-images'
export const fallbackProductImageUrl = productImageFallbackUrl

// Keeps a single `.in('id', …)` request inside a sane URL length; a wide order
// history can otherwise pull in hundreds of ids at once.
const PRODUCT_IMAGE_BATCH_SIZE = 200

/**
 * Resolves the first catalogue image for many products in one request.
 *
 * Values are the raw `image_urls[0]` entries, so a product with no image is
 * reported as `undefined` and the caller decides its own fallback. Failures are
 * absorbed (an empty/partial map) so a product read can never break the page
 * that is only trying to decorate rows with a thumbnail.
 *
 * @param {Array<string|null|undefined>} productIds
 * @returns {Promise<Map<string, string|undefined>>} Product id -> first image URL.
 */
export async function fetchProductImageUrlMap(productIds) {
    const uniqueIds = [...new Set(productIds.filter(Boolean))]
    const urlMap = new Map()

    for (let start = 0; start < uniqueIds.length; start += PRODUCT_IMAGE_BATCH_SIZE) {
        const batch = uniqueIds.slice(start, start + PRODUCT_IMAGE_BATCH_SIZE)

        const { data, error } = await supabase
            .from('products')
            .select('id, image_urls')
            .in('id', batch)

        if (error || !data) {
            continue
        }

        data.forEach((row) => urlMap.set(row.id, row.image_urls?.[0]))
    }

    return urlMap
}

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

/**
 * Uploads an image to the `product-images` bucket and returns its public URL.
 * @param {File} imageFile
 * @returns {Promise<string>}
 */
export async function uploadedProductImageUrl(imageFile) {
    const fileExtension = imageFile.name.split('.').pop()
    const imagePath = `${crypto.randomUUID()}.${fileExtension}`

    const { data: uploadedImage, error: uploadError } = await supabase.storage
        .from(productImagesBucket)
        .upload(imagePath, imageFile, {
            cacheControl: '3600',
            upsert: false,
        })

    if (uploadError) {
        throw uploadError
    }

    const { data: publicImage } = supabase.storage
        .from(productImagesBucket)
        .getPublicUrl(uploadedImage.path)

    return publicImage.publicUrl
}

import { supabase } from '../../../lib/supabaseClient.js'
import { productImageFallbackUrl } from '../../../shared/utils/productImageFallback.js'

export const productImagesBucket = 'product-images'
export const fallbackProductImageUrl = productImageFallbackUrl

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

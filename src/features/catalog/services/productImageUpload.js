import { supabase } from '../../../lib/supabaseClient.js'
import { productImagesBucket } from './productImageConstants.js'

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

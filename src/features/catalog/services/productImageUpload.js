import { supabase } from '../../../lib/supabaseClient.js'
import { compressProductImage } from './productImageCompress.js'
import { productImagesBucket } from './productImageConstants.js'

/**
 * Uploads an image to the `product-images` bucket and returns its public URL.
 * The file is downscaled + re-encoded to WebP first (see productImageCompress.js);
 * that step returns the original file on any failure, so the upload still works.
 * @param {File} imageFile
 * @returns {Promise<string>}
 */
export async function uploadedProductImageUrl(imageFile) {
    const uploadFile = await compressProductImage(imageFile)
    const fileExtension = uploadFile.name.split('.').pop()
    const imagePath = `${crypto.randomUUID()}.${fileExtension}`

    const { data: uploadedImage, error: uploadError } = await supabase.storage
        .from(productImagesBucket)
        .upload(imagePath, uploadFile, {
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

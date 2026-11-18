import { supabase } from '../../../lib/supabaseClient.js'
import { productPayload } from './productPayloads.js'

/**
 * Updates a product (admin), with the same `min_stock_level` retry as create.
 * @param {string} productId
 * @param {object} productForm Validated admin product form.
 * @returns {Promise<import('../../../shared/types/database.js').ProductRow>}
 */
export async function updateProduct(productId, productForm) {
    const payload = productPayload(productForm)

    let { data: updatedProduct, error: updateError } = await supabase
        .from('products')
        .update(payload)
        .eq('id', productId)
        .select()
        .single()

    if (updateError && (updateError.message?.includes('min_stock_level') || updateError.code === 'PGRST204' || updateError.status === 400)) {
        delete payload.min_stock_level
        const retry = await supabase
            .from('products')
            .update(payload)
            .eq('id', productId)
            .select()
            .single()
        updatedProduct = retry.data
        updateError = retry.error
    }

    if (updateError) {
        throw updateError
    }

    return updatedProduct
}

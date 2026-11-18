import { supabase } from '../../../lib/supabaseClient.js'

/**
 * Applies an update and retries without `previous_discounted_price` for schemas
 * that predate that column (3 discount writers share this fallback).
 * @param {string} productId
 * @param {object} updatePayload
 */
export async function updateProductWithDiscountRetry(productId, updatePayload) {
    let { data: updatedProduct, error } = await supabase
        .from('products')
        .update(updatePayload)
        .eq('id', productId)
        .select()
        .single()

    if (error && error.message?.includes('previous_discounted_price')) {
        delete updatePayload.previous_discounted_price
        const retry = await supabase
            .from('products')
            .update(updatePayload)
            .eq('id', productId)
            .select()
            .single()
        updatedProduct = retry.data
        error = retry.error
    }

    if (error) {
        throw error
    }

    return updatedProduct
}

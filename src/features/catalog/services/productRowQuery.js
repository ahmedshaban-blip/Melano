import { supabase } from '../../../lib/supabaseClient.js'

/**
 * Loads a single product row by id.
 * @param {string} productId
 * @returns {Promise<import('../../../shared/types/database.js').ProductRow>}
 */
export async function productRow(productId) {
    const { data: product, error: productError } = await supabase
        .from('products')
        .select('*')
        .eq('id', productId)
        .single()

    if (productError) {
        throw productError
    }

    return product
}

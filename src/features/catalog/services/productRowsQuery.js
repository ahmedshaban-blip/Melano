import { supabase } from '../../../lib/supabaseClient.js'

/**
 * Loads all product rows, newest first (admin inventory).
 * @returns {Promise<import('../../../shared/types/database.js').ProductRow[]>}
 */
export async function productRows() {
    const { data: productList, error: listError } = await supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false })

    if (listError) {
        throw listError
    }

    return productList
}

import { supabase } from '../../../lib/supabaseClient.js'
import { isProductUuid } from '../../../shared/utils/productSlug.js'

/**
 * Loads a single product row by id or URL slug.
 *
 * Product links are slug-based; legacy id links (old sitemap, snapshots in
 * existing carts/wishlists) still resolve through the uuid branch and then
 * canonicalize to the slug URL on the page itself.
 * @param {string} productIdOrSlug
 * @returns {Promise<import('../../../shared/types/database.js').ProductRow>}
 */
export async function productRow(productIdOrSlug) {
    const column = isProductUuid(productIdOrSlug) ? 'id' : 'slug'
    const { data: product, error: productError } = await supabase
        .from('products')
        .select('*')
        .eq(column, productIdOrSlug)
        .single()

    if (productError) {
        throw productError
    }

    return product
}

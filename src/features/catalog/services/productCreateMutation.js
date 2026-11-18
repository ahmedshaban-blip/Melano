import { supabase } from '../../../lib/supabaseClient.js'
import { productInsertPayload } from './productPayloads.js'
import { currentUserId } from './productMutationUser.js'

/**
 * Creates a product (admin). Retries without `min_stock_level` for schemas
 * that predate that column.
 * @param {object} productForm Validated admin product form.
 * @returns {Promise<import('../../../shared/types/database.js').ProductRow>}
 */
export async function createProduct(productForm) {
    const createdByUserId = await currentUserId()
    const payload = productInsertPayload(productForm, createdByUserId)

    let { data: createdProduct, error: createError } = await supabase
        .from('products')
        .insert(payload)
        .select()
        .single()

    if (createError && (createError.message?.includes('min_stock_level') || createError.code === 'PGRST204' || createError.status === 400)) {
        delete payload.min_stock_level
        const retry = await supabase
            .from('products')
            .insert(payload)
            .select()
            .single()
        createdProduct = retry.data
        createError = retry.error
    }

    if (createError) {
        throw createError
    }

    return createdProduct
}

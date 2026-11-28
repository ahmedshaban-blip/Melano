import { supabase } from '../../../lib/supabaseClient.js'
import { productInsertPayload } from './productPayloads.js'
import { currentUserId } from './productMutationUser.js'

async function insertProductRow(payload) {
    return supabase
        .from('products')
        .insert(payload)
        .select()
        .single()
}

/**
 * Creates a product (admin). Retries without `min_stock_level` for schemas
 * that predate that column, and gives a colliding slug a short unique suffix.
 * @param {object} productForm Validated admin product form.
 * @returns {Promise<import('../../../shared/types/database.js').ProductRow>}
 */
export async function createProduct(productForm) {
    const createdByUserId = await currentUserId()
    const payload = productInsertPayload(productForm, createdByUserId)

    let { data: createdProduct, error: createError } = await insertProductRow(payload)

    // Duplicate slug (two products sharing a title): append a short timestamp
    // suffix so URLs stay unique. Rare — only exact-title collisions hit it.
    if (createError?.code === '23505' && payload.slug) {
        payload.slug = `${payload.slug}-${Date.now().toString(36).slice(-4)}`
        ;({ data: createdProduct, error: createError } = await insertProductRow(payload))
    }

    if (createError && (createError.message?.includes('min_stock_level') || createError.code === 'PGRST204' || createError.status === 400)) {
        delete payload.min_stock_level
        const retry = await insertProductRow(payload)
        createdProduct = retry.data
        createError = retry.error
    }

    if (createError) {
        throw createError
    }

    return createdProduct
}

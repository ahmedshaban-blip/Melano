import { supabase } from '../../../lib/supabaseClient.js'
import { productInsertPayload, productPayload } from './productPayloads.js'

async function currentUserId() {
    const { data: sessionUser, error: userError } = await supabase.auth.getUser()

    if (userError) {
        throw userError
    }

    return sessionUser.user?.id ?? null
}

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

/**
 * Deletes a product (admin).
 *
 * `RETURNING id` is what makes the mutation verifiable: PostgREST reports a
 * delete that matched no visible row (blocked by RLS, already removed) as a
 * success with an empty payload, so without the check the caller would treat
 * a no-op as a completed delete.
 *
 * @param {string} productId
 * @returns {Promise<void>}
 */
export async function deleteProduct(productId) {
    const { data: deletedRows, error: deleteError } = await supabase
        .from('products')
        .delete()
        .eq('id', productId)
        .select('id')

    if (deleteError) {
        throw deleteError
    }

    if (!deletedRows?.length) {
        throw new Error('لم يتم حذف المنتج. تحقّق من صلاحياتك أو من وجود المنتج في المخزون.')
    }
}

import { supabase } from '../../../lib/supabaseClient.js'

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

import { supabase } from '../../../lib/supabaseClient.js'
import { withResolvedProductImages } from './orderImageResolver.js'

/**
 * Loads orders (newest first) with customer + items joins for admin, then
 * enriches the line items with product images.
 * Supports optional server-side pagination; without args returns all rows.
 * @param {{ page?: number, pageSize?: number }} [args={}]
 * @returns {Promise<import('../../../shared/types/database.js').OrderRow[] | { orders: import('../../../shared/types/database.js').OrderRow[], total: number }>}
 */
export async function orderRows({ page, pageSize } = {}) {
    // Server-side pagination (mirrors searchProductsByTitle page/pageSize pattern).
    if (Number.isInteger(page) && Number.isInteger(pageSize) && pageSize > 0) {
        const from = page * pageSize
        const to = from + pageSize - 1
        const { data: orders, error: orderError, count } = await supabase
            .from('orders')
            .select('*, customers(*), order_items(*)', { count: 'exact' })
            .order('created_at', { ascending: false })
            .range(from, to)

        if (orderError) {
            throw orderError
        }

        const totalCount = count ?? (orders || []).length
        return {
            rows: await withResolvedProductImages(orders || []),
            totalCount,
            hasMore: from + (orders || []).length < totalCount,
        }
    }

    const { data: orders, error: orderError } = await supabase
        .from('orders')
        .select('*, customers(*), order_items(*)')
        .order('created_at', { ascending: false })

    if (orderError) {
        throw orderError
    }

    return withResolvedProductImages(orders || [])
}

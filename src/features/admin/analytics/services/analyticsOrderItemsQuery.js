import { supabase } from '../../../../lib/supabaseClient.js'

/**
 * Second-stage analytics read: line items for the given orders. Kept separate so
 * the table reader stays a thin orchestrator.
 * @param {Array<{ id: string }>} orders
 * @returns {Promise<Array<object>>}
 */
export async function fetchOrderItems(orders) {
    if (orders.length === 0) return []

    const orderIds = orders.map(o => o.id)
    const { data: orderItemsResponse, error: orderItemsError } = await supabase
        .from('order_items')
        .select('id, order_id, product_id, product_name, unit_price, quantity, image_url')
        .in('order_id', orderIds)

    if (orderItemsError) {
        throw orderItemsError
    }

    return orderItemsResponse || []
}

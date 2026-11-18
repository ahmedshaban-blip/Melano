import { supabase } from '../../../lib/supabaseClient.js'

/**
 * Updates an order's status (admin only — enforced by RLS + app boundary).
 * @param {string} orderId
 * @param {import('../../../shared/types/database.js').OrderStatus | string} status
 * @returns {Promise<void>}
 */
export async function updateOrderStatus(orderId, status) {
    const { error: statusError } = await supabase
        .from('orders')
        .update({ status })
        .eq('id', orderId)

    if (statusError) {
        throw statusError
    }
}

/**
 * Creates a storefront order via the `place_storefront_order` RPC.
 * Security: only product ids + quantities are sent; unit prices, shipping,
 * COD fee and the grand total are recomputed server-side from `products`
 * and `settings`, so client-side tampering cannot change what is charged.
 * @param {import('../../../shared/types/database.js').PlaceStorefrontOrderArgs} args
 * @returns {Promise<import('../../../shared/types/database.js').OrderRow>} The created order row.
 */
export async function createStorefrontOrder({ customerId, shippingAddress, items, paymentMethod }) {
    // Security: order totals and unit prices are recomputed server-side by
    // place_storefront_order(). The client sends only product ids + quantities.
    const itemsPayload = items.map((item) => ({
        product_id: item.productId,
        quantity: item.quantity,
    }));

    const { data: orderData, error } = await supabase.rpc('place_storefront_order', {
        p_customer_id: customerId || null,
        p_shipping_address: shippingAddress,
        p_payment_method: paymentMethod || 'cash',
        p_items: itemsPayload,
    })

    if (error) {
        throw error
    }

    return orderData
}

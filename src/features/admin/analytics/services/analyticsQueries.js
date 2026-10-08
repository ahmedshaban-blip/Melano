import { supabase } from '../../../../lib/supabaseClient.js'

/**
 * Analytics data-access layer.
 *
 * Reads the five tables the overview needs in one round trip: `products`,
 * `customers`, `orders`, `order_items`, `wishlist_items`. `products` is
 * never date-filtered (it backs catalogue lookups such as titles, categories
 * and brands for every other series).
 *
 * @module services/analyticsQueries
 */

/**
 * Second-stage read: line items for the given orders.
 * @param {Array<{ id: string }>} orders
 * @returns {Promise<Array<object>>}
 */
async function fetchOrderItems(orders) {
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

/**
 * Fetches every table row the analytics overview aggregates over.
 * Rejects with the first Supabase error, so callers can surface it as-is.
 * @param {Date|null} startDate Lower bound, or `null` for unbounded periods.
 * @param {Date} endDate Upper bound.
 * @returns {Promise<{ products: Array<object>, customers: Array<object>, orders: Array<object>, orderItems: Array<object>, wishlistItems: Array<object> }>}
 */
export async function fetchAnalyticsTables(startDate, endDate) {
    const productsQuery = supabase.from('products').select('id, title, category, price, image_urls, brand').order('created_at', { ascending: false })

    let customersQuery = supabase.from('customers').select('id, loyalty_tier, created_at').order('created_at', { ascending: false })
    if (startDate) {
        customersQuery = customersQuery.gte('created_at', startDate.toISOString()).lte('created_at', endDate.toISOString())
    }

    let ordersQuery = supabase.from('orders').select('id, placed_at, created_at, total_amount, status, customers(id, full_name, email, phone, loyalty_tier)').order('created_at', { ascending: false })
    if (startDate) {
        ordersQuery = ordersQuery.gte('placed_at', startDate.toISOString()).lte('placed_at', endDate.toISOString())
    }

    let wishlistItemsQuery = supabase.from('wishlist_items').select('id, created_at, product_id')
    if (startDate) {
        wishlistItemsQuery = wishlistItemsQuery.gte('created_at', startDate.toISOString()).lte('created_at', endDate.toISOString())
    }

    const [productsResponse, customersResponse, ordersResponse, wishlistItemsResponse] = await Promise.all([
        productsQuery,
        customersQuery,
        ordersQuery,
        wishlistItemsQuery,
    ])

    const queryError =
        productsResponse.error ||
        customersResponse.error ||
        ordersResponse.error ||
        wishlistItemsResponse.error

    if (queryError) {
        throw queryError
    }

    const ordersData = ordersResponse.data || []

    return {
        products: productsResponse.data || [],
        customers: customersResponse.data || [],
        orders: ordersData,
        orderItems: await fetchOrderItems(ordersData),
        wishlistItems: wishlistItemsResponse.data || [],
    }
}

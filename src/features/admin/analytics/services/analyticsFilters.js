/**
 * In-memory period filtering for analytics rows.
 *
 * Supabase already narrows `customers`, `orders` and `wishlist_items`, but
 * `order_items` are only scoped by parent order, so the overview re-applies
 * the window in memory before aggregating.
 *
 * @module services/analyticsFilters
 */

/**
 * @param {string|Date|null} dateValue
 * @param {Date|null} startDate `null` means unbounded.
 * @param {Date} endDate
 * @returns {boolean}
 */
function isWithinPeriod(dateValue, startDate, endDate) {
    if (!startDate) return true
    const date = new Date(dateValue)
    return date >= startDate && date <= endDate
}

/**
 * Narrows each table's rows to the selected period. Line items follow their
 * parent order, so only orders inside the window contribute.
 * @param {{ orders: Array<object>, customers: Array<object>, wishlistItems: Array<object>, orderItems: Array<object> }} tables
 * @param {Date|null} startDate `null` means unbounded.
 * @param {Date} endDate
 * @returns {{ filteredOrders: Array<object>, filteredCustomers: Array<object>, filteredWishlistItems: Array<object>, filteredOrderItems: Array<object> }}
 */
export function filterAnalyticsRows({ orders, customers, wishlistItems, orderItems }, startDate, endDate) {
    const filteredOrders = orders.filter(order => isWithinPeriod(order.placed_at || order.created_at, startDate, endDate))
    const filteredCustomers = customers.filter(customer => isWithinPeriod(customer.created_at, startDate, endDate))
    const filteredWishlistItems = wishlistItems.filter(item => isWithinPeriod(item.created_at, startDate, endDate))

    const orderIdsSet = new Set(filteredOrders.map(o => o.id))
    const filteredOrderItems = orderItems.filter(item => orderIdsSet.has(item.order_id))

    return { filteredOrders, filteredCustomers, filteredWishlistItems, filteredOrderItems }
}

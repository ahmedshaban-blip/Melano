/**
 * Order-side aggregations: status distribution and the customer leaderboard.
 * Both read the period's orders and the `customers` join on each row.
 *
 * @module services/analyticsOrderAggregations
 */

/**
 * Order status breakdown with share-of-orders percentages. Statuses outside
 * the tracked set fall back to `new` so the percentages still sum to 100%.
 * @param {Array<{ status?: string }>} orders
 * @param {number} totalOrders Denominator for the percentages.
 * @returns {Array<{ statusKey: string, label: string, count: number, color: string, percentage: number }>}
 */
export function buildOrderStatusDistribution(orders, totalOrders) {
    const statusCounts = {
        new: 0,
        processing: 0,
        completed: 0,
        cancelled: 0,
    }

    orders.forEach(o => {
        const status = o.status || 'new'
        if (status in statusCounts) {
            statusCounts[status] += 1
        } else {
            statusCounts.new += 1 // fallback
        }
    })

    return [
        { statusKey: 'new', label: 'جديد', count: statusCounts.new, color: '#E7B7D5' },
        { statusKey: 'processing', label: 'قيد التحضير', count: statusCounts.processing, color: '#415ba4' },
        { statusKey: 'completed', label: 'مكتمل', count: statusCounts.completed, color: '#d279af' },
        { statusKey: 'cancelled', label: 'ملغي', count: statusCounts.cancelled, color: '#ba1a1a' },
    ].map(item => ({
        ...item,
        percentage: totalOrders > 0 ? (item.count / totalOrders) * 100 : 0
    }))
}

/**
 * Highest spenders, aggregated per customer. Orders without a customer join
 * (deleted accounts) are skipped.
 * @param {Array<{ total_amount: number, customers?: object }>} orders
 * @returns {Array<object>} Up to 5 entries.
 */
export function buildTopCustomers(orders) {
    const customerMap = new Map()

    orders.forEach(order => {
        const cust = order.customers
        if (!cust) return

        const customerId = cust.id
        const amount = Number(order.total_amount)

        if (customerMap.has(customerId)) {
            const customerObj = customerMap.get(customerId)
            customerObj.ordersCount += 1
            customerObj.totalSpent += amount
        } else {
            customerMap.set(customerId, {
                id: customerId,
                name: cust.full_name,
                email: cust.email || 'لا يوجد بريد',
                phone: cust.phone || 'لا يوجد هاتف',
                loyaltyTier: cust.loyalty_tier || 'برونزي',
                ordersCount: 1,
                totalSpent: amount,
            })
        }
    })

    return [...customerMap.values()]
        .sort((a, b) => b.totalSpent - a.totalSpent)
        .slice(0, 5)
}

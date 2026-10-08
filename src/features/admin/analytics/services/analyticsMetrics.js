import { formatDateKey } from './analyticsDateLabels.js'

/**
 * Top-level metric tiles and the sales/order trend series.
 * Both operate on rows already narrowed by `filterAnalyticsRows`.
 *
 * @module services/analyticsMetrics
 */

/**
 * @param {{ orders: Array<object>, customers: Array<object>, wishlistItems: Array<object> }} rows
 * @returns {{ totalSales: number, totalOrders: number, averageOrderValue: number, newCustomers: number, wishlistAdditions: number, loyaltySignups: number }}
 */
export function computeOverviewMetrics({ orders, customers, wishlistItems }) {
    const totalSales = orders.reduce((sum, order) => sum + Number(order.total_amount), 0)
    const totalOrders = orders.length
    const averageOrderValue = totalOrders > 0 ? totalSales / totalOrders : 0

    return {
        totalSales,
        totalOrders,
        averageOrderValue,
        newCustomers: customers.length,
        wishlistAdditions: wishlistItems.length,
        loyaltySignups: customers.filter(c => c.loyalty_tier).length,
    }
}

/**
 * Builds the continuous sales/order trend chart. Daily buckets are
 * pre-seeded to zero so gaps still render; monthly buckets only appear for
 * months that actually have orders. Each bucket carries a `sortKey` so the
 * result is chronologically ordered regardless of insertion.
 * @param {{ orders: Array<object> }} rows
 * @param {Date|null} startDate `null` means unbounded.
 * @param {Date} endDate
 * @param {'day'|'month'} formatType
 * @returns {Array<{ dateLabel: string, sales: number, orders: number, sortKey: number }>}
 */
export function computeSalesTrends({ orders }, startDate, endDate, formatType) {
    const trendsMap = new Map()

    if (formatType === 'day' && startDate) {
        // Initialize all days in the range to 0 to ensure continuous charts
        const iterDate = new Date(startDate)
        while (iterDate <= endDate) {
            const key = formatDateKey(iterDate, 'day')
            trendsMap.set(key, { dateLabel: key, sales: 0, orders: 0, sortKey: new Date(iterDate).getTime() })
            iterDate.setDate(iterDate.getDate() + 1)
        }
    }

    orders.forEach(order => {
        const orderDate = new Date(order.placed_at || order.created_at)
        const key = formatDateKey(orderDate, formatType)
        const amount = Number(order.total_amount)

        if (trendsMap.has(key)) {
            const existing = trendsMap.get(key)
            existing.sales += amount
            existing.orders += 1
        } else {
            // For monthly layout or custom dates, insert as they appear
            // Sort key is based on the date
            const sortKey = new Date(orderDate.getFullYear(), orderDate.getMonth(), formatType === 'day' ? orderDate.getDate() : 1).getTime()
            trendsMap.set(key, { dateLabel: key, sales: amount, orders: 1, sortKey })
        }
    })

    return [...trendsMap.values()].sort((a, b) => a.sortKey - b.sortKey)
}

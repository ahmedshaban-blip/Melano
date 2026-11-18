import { getLocalDateKey, getLocalMonthKey } from './dateHelpers.js'

// Distribute each order's amount into the point its date/month matches.
export function distributeOrders(points, orders, period) {
    orders.forEach(order => {
        const orderDate = new Date(order.placed_at)
        const orderAmount = Number(order.total_amount) || 0

        points.forEach(p => {
            const isMatch = (period === '7-days' || period === '30-days' || (period === 'custom' && points.length <= 31))
                ? (p.key === getLocalDateKey(orderDate))
                : (p.key === getLocalMonthKey(orderDate))

            if (isMatch) {
                p.amount += orderAmount
            }
        })
    })

    return points
}

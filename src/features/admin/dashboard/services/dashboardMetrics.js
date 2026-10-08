import { getPeriodRanges, valuesInsidePeriod } from './dateHelpers.js'
import { trendSummary } from './trendHelpers.js'

function emptyDashboardMetrics() {
    return {
        totalSales: 0,
        totalOrders: 0,
        totalCustomers: 0,
        pendingOrders: 0,
        activeProducts: 0,
        draftProducts: 0,
        lowStockProducts: 0,
        inventoryValue: 0,
        bestSellerName: 'لا يوجد',
        bestSellerFooter: 'لا توجد مبيعات بعد',
        trends: {
            sales: trendSummary(0, 0),
            orders: trendSummary(0, 0),
            customers: trendSummary(0, 0),
        },
    }
}

function salesTotal(orders) {
    return orders.reduce((sum, order) => sum + Number(order.total_amount), 0)
}

function metricTrends({ customers, orders }, period, customStart = null, customEnd = null) {
    const { currentStart, currentEnd, previousStart, previousEnd } = getPeriodRanges(period, customStart, customEnd)

    const currentOrders = valuesInsidePeriod(orders, 'placed_at', currentStart, currentEnd)
    const previousOrders = valuesInsidePeriod(orders, 'placed_at', previousStart, previousEnd)
    const currentCustomers = valuesInsidePeriod(customers, 'created_at', currentStart, currentEnd)
    const previousCustomers = valuesInsidePeriod(customers, 'created_at', previousStart, previousEnd)

    return {
        sales: trendSummary(salesTotal(currentOrders), salesTotal(previousOrders)),
        orders: trendSummary(currentOrders.length, previousOrders.length),
        customers: trendSummary(currentCustomers.length, previousCustomers.length),
    }
}

function bestSellerFromItems(orderItems) {
    const productSales = new Map()

    orderItems.forEach((orderItem) => {
        const productKey = orderItem.product_sku || orderItem.product_name
        const previousQuantity = productSales.get(productKey)?.quantity || 0
        productSales.set(productKey, {
            name: orderItem.product_name,
            quantity: previousQuantity + orderItem.quantity,
        })
    })

    return [...productSales.values()].sort((first, second) => second.quantity - first.quantity)[0]
}

export function metricSummary({ products, customers, orders, orderItems }, period, customStart = null, customEnd = null) {
    const metrics = emptyDashboardMetrics()
    const bestSeller = bestSellerFromItems(orderItems)

    metrics.totalSales = orders.reduce((sum, order) => sum + Number(order.total_amount), 0)
    metrics.totalOrders = orders.length
    metrics.totalCustomers = customers.length
    metrics.pendingOrders = orders.filter((order) => ['new', 'processing'].includes(order.status)).length
    metrics.activeProducts = products.filter((product) => product.status === 'نشط').length
    metrics.draftProducts = products.filter((product) => product.status === 'مسودة').length
    metrics.lowStockProducts = products.filter((product) => product.quantity <= 10).length
    metrics.inventoryValue = products.reduce((sum, product) => sum + Number(product.price) * product.quantity, 0)
    metrics.bestSellerName = bestSeller?.name || metrics.bestSellerName
    metrics.bestSellerFooter = bestSeller ? `${bestSeller.quantity} وحدة مباعة` : metrics.bestSellerFooter
    metrics.trends = metricTrends({ customers, orders }, period, customStart, customEnd)

    return metrics
}
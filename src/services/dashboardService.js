import { supabase } from '../lib/supabaseClient.js'
import {
    dashboardProductFromRow,
    formatCurrency,
} from './productService.js'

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

function dateDaysAgo(days) {
    const date = new Date()
    date.setDate(date.getDate() - days)
    return date
}

function percentageChange(currentValue, previousValue) {
    if (currentValue === 0 && previousValue === 0) {
        return 0
    }

    if (previousValue === 0) {
        return 100
    }

    return ((currentValue - previousValue) / previousValue) * 100
}

export function trendSummary(currentValue, previousValue) {
    const change = percentageChange(currentValue, previousValue)

    return {
        value: Math.abs(change),
        direction: change > 0 ? 'up' : change < 0 ? 'down' : 'flat',
        currentValue,
        previousValue,
    }
}

export function trendLabel(trend) {
    const sign = trend.direction === 'up' ? '+' : trend.direction === 'down' ? '-' : ''
    return `${sign}${trend.value.toFixed(1)}%`
}

function valuesInsidePeriod(records, dateField, startDate, endDate) {
    return records.filter((record) => {
        const recordDate = new Date(record[dateField])
        return recordDate >= startDate && recordDate < endDate
    })
}

function salesTotal(orders) {
    return orders.reduce((sum, order) => sum + Number(order.total_amount), 0)
}

function metricTrends({ customers, orders }) {
    const now = new Date()
    const currentStartDate = dateDaysAgo(30)
    const previousStartDate = dateDaysAgo(60)
    const currentOrders = valuesInsidePeriod(orders, 'placed_at', currentStartDate, now)
    const previousOrders = valuesInsidePeriod(orders, 'placed_at', previousStartDate, currentStartDate)
    const currentCustomers = valuesInsidePeriod(customers, 'created_at', currentStartDate, now)
    const previousCustomers = valuesInsidePeriod(customers, 'created_at', previousStartDate, currentStartDate)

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

function metricSummary({ products, customers, orders, orderItems }) {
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
    metrics.trends = metricTrends({ customers, orders })

    return metrics
}

function lowStockActivities(products) {
    return products
        .filter((product) => product.quantity <= 10)
        .slice(0, 2)
        .map((product) => ({
            id: `stock-${product.id}`,
            title: 'تنبيه المخزون',
            desc: `${product.title} منخفض في المخزون (بقي ${product.quantity} قطع)`,
            time: 'الآن',
            type: 'tertiary',
        }))
}

function orderActivities(orders) {
    return orders.slice(0, 3).map((order) => ({
        id: `order-${order.id}`,
        title: `طلب جديد رقم #${order.order_number}`,
        desc: `${order.customers?.full_name || 'عميل'} أنشأ طلب بقيمة ${formatCurrency(Number(order.total_amount))}`,
        time: 'حديثاً',
        type: 'primary',
    }))
}

function productActivities(products) {
    return products.slice(0, 2).map((product) => ({
        id: `product-${product.id}`,
        title: 'منتج جديد',
        desc: `تمت إضافة ${product.title} إلى المخزون`,
        time: 'حديثاً',
        type: 'secondary',
    }))
}

async function dashboardTables() {
    const [productsResponse, customersResponse, ordersResponse, orderItemsResponse] = await Promise.all([
        supabase.from('products').select('*').order('created_at', { ascending: false }),
        supabase.from('customers').select('*').order('created_at', { ascending: false }),
        supabase.from('orders').select('*, customers(*)').order('placed_at', { ascending: false }),
        supabase.from('order_items').select('*'),
    ])

    const tableError = productsResponse.error || customersResponse.error || ordersResponse.error || orderItemsResponse.error

    if (tableError) {
        throw tableError
    }

    return {
        products: productsResponse.data,
        customers: customersResponse.data,
        orders: ordersResponse.data,
        orderItems: orderItemsResponse.data,
    }
}

export async function dashboardOverview() {
    const tables = await dashboardTables()
    const activeProducts = tables.products.filter((product) => product.status === 'نشط')

    return {
        metrics: metricSummary(tables),
        activities: [
            ...orderActivities(tables.orders),
            ...lowStockActivities(tables.products),
            ...productActivities(tables.products),
        ].slice(0, 6),
        spotlightProducts: activeProducts.slice(0, 3).map(dashboardProductFromRow),
    }
}

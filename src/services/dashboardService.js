import { supabase } from '../lib/supabaseClient.js'
import {
    dashboardProductFromRow,
    formatCurrency,
} from './productService.js'
import * as XLSX from 'xlsx'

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

function getPeriodRanges(period, customStart = null, customEnd = null) {
    const now = new Date()
    let currentStart, currentEnd, previousStart, previousEnd

    currentEnd = now
    if (period === '7-days') {
        currentStart = dateDaysAgo(7)
        previousEnd = currentStart
        previousStart = dateDaysAgo(14)
    } else if (period === '30-days') {
        currentStart = dateDaysAgo(30)
        previousEnd = currentStart
        previousStart = dateDaysAgo(60)
    } else if (period === 'year') {
        const currentYear = now.getFullYear()
        currentStart = new Date(currentYear, 0, 1)
        previousEnd = new Date(currentYear - 1, 11, 31, 23, 59, 59)
        previousStart = new Date(currentYear - 1, 0, 1)
    } else if (period === 'custom' && customStart) {
        currentStart = new Date(customStart)
        if (customEnd) {
            const end = new Date(customEnd)
            end.setHours(23, 59, 59, 999)
            currentEnd = end
        } else {
            currentEnd = now
        }
        const diffTime = Math.abs(currentEnd - currentStart)
        previousEnd = new Date(currentStart.getTime() - 1)
        previousStart = new Date(currentStart.getTime() - diffTime)
    } else {
        // 'all' or default -> last 30 days vs previous 30 days for trend comparison
        currentStart = dateDaysAgo(30)
        previousEnd = currentStart
        previousStart = dateDaysAgo(60)
    }

    return { currentStart, currentEnd, previousStart, previousEnd }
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

function metricSummary({ products, customers, orders, orderItems }, period, customStart = null, customEnd = null) {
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

function formatRelativeTime(dateInput) {
    if (!dateInput) return 'الآن'
    const date = new Date(dateInput)
    const now = new Date()
    const diffMs = now - date
    const diffSec = Math.floor(diffMs / 1000)
    const diffMin = Math.floor(diffSec / 60)
    const diffHour = Math.floor(diffMin / 60)
    const diffDay = Math.floor(diffHour / 24)

    if (diffSec < 60) {
        return 'الآن'
    } else if (diffMin < 60) {
        if (diffMin === 1) return 'منذ دقيقة'
        if (diffMin === 2) return 'منذ دقيقتين'
        if (diffMin >= 3 && diffMin <= 10) return `منذ ${diffMin} دقائق`
        return `منذ ${diffMin} دقيقة`
    } else if (diffHour < 24) {
        if (diffHour === 1) return 'منذ ساعة'
        if (diffHour === 2) return 'منذ ساعتين'
        if (diffHour >= 3 && diffHour <= 10) return `منذ ${diffHour} ساعات`
        return `منذ ${diffHour} ساعة`
    } else if (diffDay < 30) {
        if (diffDay === 1) return 'أمس'
        if (diffDay === 2) return 'منذ يومين'
        if (diffDay >= 3 && diffDay <= 10) return `منذ ${diffDay} أيام`
        return `منذ ${diffDay} يوم`
    } else {
        return date.toLocaleDateString('ar-EG', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        })
    }
}

function getLocalDateKey(date) {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
}

function getLocalMonthKey(date) {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    return `${year}-${month}`
}

function getChartData(orders, period, customStart = null, customEnd = null) {
    const now = new Date()
    let points = []

    if (period === '7-days') {
        for (let i = 6; i >= 0; i--) {
            const d = new Date()
            d.setDate(now.getDate() - i)
            d.setHours(0, 0, 0, 0)
            const label = d.toLocaleDateString('ar-EG', { weekday: 'long' })
            const shortLabel = d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' })
            points.push({
                key: getLocalDateKey(d),
                label: label,
                shortLabel: shortLabel,
                amount: 0,
            })
        }
    } else if (period === '30-days') {
        for (let i = 29; i >= 0; i--) {
            const d = new Date()
            d.setDate(now.getDate() - i)
            d.setHours(0, 0, 0, 0)
            const label = d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' })
            points.push({
                key: getLocalDateKey(d),
                label: label,
                shortLabel: label,
                amount: 0,
            })
        }
    } else if (period === 'year') {
        const currentYear = now.getFullYear()
        for (let m = 0; m < 12; m++) {
            const d = new Date(currentYear, m, 1)
            const label = d.toLocaleDateString('ar-EG', { month: 'long' })
            points.push({
                key: getLocalMonthKey(d),
                label: label,
                shortLabel: label,
                amount: 0,
            })
        }
    } else if (period === 'custom' && customStart) {
        const start = new Date(customStart)
        const end = customEnd ? new Date(customEnd) : now
        start.setHours(0, 0, 0, 0)
        end.setHours(23, 59, 59, 999)

        const diffTime = Math.abs(end - start)
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

        if (diffDays <= 31) {
            const temp = new Date(start)
            while (temp <= end) {
                const label = temp.toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' })
                points.push({
                    key: getLocalDateKey(temp),
                    label: label,
                    shortLabel: label,
                    amount: 0,
                })
                temp.setDate(temp.getDate() + 1)
            }
        } else {
            const temp = new Date(start)
            while (temp <= end) {
                const label = temp.toLocaleDateString('ar-EG', { year: 'numeric', month: 'long' })
                const key = getLocalMonthKey(temp)
                if (!points.some(p => p.key === key)) {
                    points.push({
                        key: key,
                        label: label,
                        shortLabel: label,
                        amount: 0,
                    })
                }
                temp.setMonth(temp.getMonth() + 1)
            }
        }
    } else {
        // 'all' -> Last 6 months or since first order, whichever is older
        let startDate = new Date()
        startDate.setMonth(startDate.getMonth() - 5)
        if (orders.length > 0) {
            const oldestOrderDate = new Date(orders[orders.length - 1].placed_at)
            if (oldestOrderDate < startDate) {
                startDate = oldestOrderDate
            }
        }
        startDate.setDate(1)
        startDate.setHours(0, 0, 0, 0)

        const temp = new Date(startDate)
        while (temp <= now) {
            const label = temp.toLocaleDateString('ar-EG', { year: 'numeric', month: 'long' })
            const key = getLocalMonthKey(temp)
            points.push({
                key: key,
                label: label,
                shortLabel: label,
                amount: 0,
            })
            temp.setMonth(temp.getMonth() + 1)
        }
    }

    // Distribute orders into points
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

function lowStockActivities(products, limit = 20) {
    return products
        .filter((product) => product.quantity <= 10)
        .slice(0, limit)
        .map((product) => {
            const timestamp = new Date(product.updated_at || product.created_at || new Date())
            return {
                id: `stock-${product.id}-${timestamp.getTime()}`,
                title: 'تنبيه المخزون',
                desc: `${product.title} منخفض في المخزون (بقي ${product.quantity} قطع)`,
                time: formatRelativeTime(timestamp),
                timestamp: timestamp,
                type: 'tertiary',
            }
        })
}

function orderActivities(orders, limit = 50) {
    return orders.slice(0, limit).map((order) => {
        const timestamp = new Date(order.placed_at)
        return {
            id: `order-${order.id}`,
            title: `طلب جديد رقم #${order.order_number}`,
            desc: `${order.customers?.full_name || 'عميل'} أنشأ طلب بقيمة ${formatCurrency(Number(order.total_amount))}`,
            time: formatRelativeTime(timestamp),
            timestamp: timestamp,
            type: 'primary',
        }
    })
}

function productActivities(products, limit = 20) {
    return products.slice(0, limit).map((product) => {
        const timestamp = new Date(product.created_at)
        return {
            id: `product-${product.id}`,
            title: 'منتج جديد',
            desc: `تمت إضافة ${product.title} إلى المخزون`,
            time: formatRelativeTime(timestamp),
            timestamp: timestamp,
            type: 'secondary',
        }
    })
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

export async function dashboardOverview(period = 'all', customStart = null, customEnd = null) {
    const tables = await dashboardTables()
    const activeProducts = tables.products.filter((product) => product.status === 'نشط')

    // Filter orders and customers by period
    let filteredOrders = tables.orders
    let filteredCustomers = tables.customers
    let filteredOrderItems = tables.orderItems

    const now = new Date()
    let startDate = null
    let endDate = now

    if (period === '7-days') {
        startDate = dateDaysAgo(7)
    } else if (period === '30-days') {
        startDate = dateDaysAgo(30)
    } else if (period === 'year') {
        startDate = new Date(now.getFullYear(), 0, 1)
    } else if (period === 'custom' && customStart) {
        startDate = new Date(customStart)
        if (customEnd) {
            const end = new Date(customEnd)
            end.setHours(23, 59, 59, 999)
            endDate = end
        }
    }

    if (startDate) {
        filteredOrders = tables.orders.filter(order => {
            const date = new Date(order.placed_at)
            return date >= startDate && date <= endDate
        })
        filteredCustomers = tables.customers.filter(customer => {
            const date = new Date(customer.created_at)
            return date >= startDate && date <= endDate
        })
        
        const orderIds = new Set(filteredOrders.map(o => o.id))
        filteredOrderItems = tables.orderItems.filter(item => orderIds.has(item.order_id))
    }

    const filteredTables = {
        ...tables,
        orders: filteredOrders,
        customers: filteredCustomers,
        orderItems: filteredOrderItems
    }

    const allActivitiesList = [
        ...orderActivities(tables.orders, 50),
        ...lowStockActivities(tables.products, 30),
        ...productActivities(tables.products, 20),
    ].sort((a, b) => b.timestamp - a.timestamp)

    return {
        metrics: metricSummary(filteredTables, period, customStart, customEnd),
        chartData: getChartData(filteredOrders, period, customStart, customEnd),
        activities: allActivitiesList.slice(0, 6),
        allActivities: allActivitiesList,
        spotlightProducts: activeProducts.slice(0, 3).map(dashboardProductFromRow),
    }
}

export async function exportDashboardToExcel(period = 'all', customStart = null, customEnd = null) {
    const tables = await dashboardTables()
    
    // Filter orders and customers by period
    let filteredOrders = tables.orders
    let filteredCustomers = tables.customers

    const now = new Date()
    let startDate = null
    let endDate = now

    if (period === '7-days') {
        startDate = dateDaysAgo(7)
    } else if (period === '30-days') {
        startDate = dateDaysAgo(30)
    } else if (period === 'year') {
        startDate = new Date(now.getFullYear(), 0, 1)
    } else if (period === 'custom' && customStart) {
        startDate = new Date(customStart)
        if (customEnd) {
            const end = new Date(customEnd)
            end.setHours(23, 59, 59, 999)
            endDate = end
        }
    }

    if (startDate) {
        filteredOrders = tables.orders.filter(order => {
            const date = new Date(order.placed_at)
            return date >= startDate && date <= endDate
        })
        filteredCustomers = tables.customers.filter(customer => {
            const date = new Date(customer.created_at)
            return date >= startDate && date <= endDate
        })
    }

    // Compute metrics for overview sheet
    const metrics = metricSummary({ ...tables, orders: filteredOrders, customers: filteredCustomers }, period, customStart, customEnd)
    
    const overviewData = [
        { 'المقياس': 'إجمالي المبيعات', 'القيمة': `${metrics.totalSales} ج.م.`, 'الوصف': 'مجموع قيم الطلبات الناجحة بالفترة المحددة' },
        { 'المقياس': 'إجمالي الطلبات', 'القيمة': `${metrics.totalOrders} طلب`, 'الوصف': 'عدد الطلبات المسجلة بالفترة المحددة' },
        { 'المقياس': 'إجمالي العملاء الجدد', 'القيمة': `${metrics.totalCustomers} عميل`, 'الوصف': 'العملاء المسجلين بالفترة المحددة' },
        { 'المقياس': 'المنتج الأكثر مبيعاً', 'القيمة': metrics.bestSellerName, 'الوصف': metrics.bestSellerFooter },
        { 'المقياس': 'المنتجات النشطة حالياً', 'القيمة': `${metrics.activeProducts} منتج`, 'الوصف': 'حالة المتجر الحالية' },
        { 'المقياس': 'قيمة المخزون الحالي', 'القيمة': `${metrics.inventoryValue} ج.م.`, 'الوصف': 'إجمالي سعر الكميات المتوفرة بالمخازن' }
    ]

    // Prepare Orders Sheet
    const ordersData = filteredOrders.map(order => ({
        'رقم الطلب': order.order_number || order.id.slice(0, 8),
        'العميل': order.customers?.full_name || 'غير معروف',
        'قيمة الطلب': `${order.total_amount} ج.م.`,
        'حالة الطلب': order.status === 'new' ? 'جديد' : order.status === 'processing' ? 'قيد التحضير' : order.status === 'completed' ? 'مكتمل' : order.status === 'cancelled' ? 'ملغي' : order.status,
        'تاريخ الطلب': new Date(order.placed_at).toLocaleDateString('ar-EG')
    }))

    // Prepare Customers Sheet
    const customersData = filteredCustomers.map(cust => ({
        'الاسم بالكامل': cust.full_name,
        'البريد الإلكتروني': cust.email || '-',
        'رقم الهاتف': cust.phone || '-',
        'تاريخ التسجيل': new Date(cust.created_at).toLocaleDateString('ar-EG')
    }))

    // Create Workbook
    const wb = XLSX.utils.book_new()
    
    // Overview Sheet
    const wsOverview = XLSX.utils.json_to_sheet(overviewData)
    wsOverview['!dir'] = 'rtl'
    XLSX.utils.book_append_sheet(wb, wsOverview, 'نظرة عامة')

    // Orders Sheet
    const wsOrders = XLSX.utils.json_to_sheet(ordersData)
    wsOrders['!dir'] = 'rtl'
    XLSX.utils.book_append_sheet(wb, wsOrders, 'سجل الطلبات')

    // Customers Sheet
    const wsCustomers = XLSX.utils.json_to_sheet(customersData)
    wsCustomers['!dir'] = 'rtl'
    XLSX.utils.book_append_sheet(wb, wsCustomers, 'قائمة العملاء')

    // Set Right-To-Left view options
    if (!wb.Workbook) wb.Workbook = {}
    if (!wb.Workbook.Views) wb.Workbook.Views = [{}]
    wb.Workbook.Views[0].RTL = true

    // Write file and trigger download
    let filename = `تقرير_لوحة_التحكم_${period}`
    if (period === 'custom' && customStart) {
        filename += `_من_${customStart}_إلى_${customEnd || 'اليوم'}`
    }
    filename += '.xlsx'

    XLSX.writeFile(wb, filename)
}

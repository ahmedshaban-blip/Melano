import { supabase } from '../../../../lib/supabaseClient.js'
import {
    dashboardProductFromRow,
    formatCurrency,
} from '../../../catalog/index.js'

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

async function dashboardTables({ ordersPage, ordersPageSize } = {}) {
    const paginateOrders = Number.isInteger(ordersPage) && Number.isInteger(ordersPageSize) && ordersPageSize > 0
    const ordersFrom = paginateOrders ? ordersPage * ordersPageSize : 0
    const ordersTo = paginateOrders ? ordersFrom + ordersPageSize - 1 : 0
    let ordersQuery = supabase.from('orders').select('*, customers(*)', { count: 'exact' }).order('created_at', { ascending: false })
    if (paginateOrders) {
        ordersQuery = ordersQuery.range(ordersFrom, ordersTo)
    }
    const [productsResponse, customersResponse, ordersResponse, orderItemsResponse] = await Promise.all([
        supabase.from('products').select('*', { count: 'exact' }).order('created_at', { ascending: false }),
        supabase.from('customers').select('*', { count: 'exact' }).order('created_at', { ascending: false }),
        ordersQuery,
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
        counts: {
            products: productsResponse.count ?? (productsResponse.data || []).length,
            customers: customersResponse.count ?? (customersResponse.data || []).length,
            orders: ordersResponse.count ?? (ordersResponse.data || []).length,
        },
    }
}

export async function dashboardOrdersPage({ page = 0, pageSize = 20 } = {}) {
    const from = page * pageSize
    const to = from + pageSize - 1
    const { data, error, count } = await supabase
        .from('orders')
        .select('*, customers(*)', { count: 'exact' })
        .order('created_at', { ascending: false })
        .range(from, to)
    if (error) throw error
    const totalCount = count ?? (data || []).length
    return {
        orders: data || [],
        totalCount,
        hasMore: from + (data || []).length < totalCount,
    }
}

export function fetchDashboardSettings(keys) {
    return supabase.from('settings').select('key, value').in('key', keys)
}

export function upsertDashboardSetting(key, value) {
    return supabase.from('settings').upsert({ key, value })
}

export function updateDashboardStock(productId, quantity) {
    return supabase.from('products')
        .update({ quantity, updated_at: new Date().toISOString() })
        .eq('id', productId)
}

export function fetchActivityOrder(orderId) {
    return supabase.from('orders')
        .select('*, customers(*), order_items(*)')
        .eq('id', orderId)
        .single()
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
        spotlightProducts: activeProducts.slice(0, 4).map(dashboardProductFromRow),
    }
}

function createStyledSheet(XLSX, title, data, headers, fields) {
    const formattedDate = new Intl.DateTimeFormat('ar-EG', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
    }).format(new Date());

    const aoa = [
        [title],
        [`تاريخ التصدير: ${formattedDate}`],
        [] // empty row
    ];

    aoa.push(headers);

    data.forEach(item => {
        const row = fields.map(field => {
            const val = item[field];
            return val !== undefined && val !== null ? val : '-';
        });
        aoa.push(row);
    });

    const ws = XLSX.utils.aoa_to_sheet(aoa);
    ws['!dir'] = 'rtl';

    // Auto-fit column widths
    const colWidths = [];
    aoa.forEach((row, rIdx) => {
        row.forEach((val, cIdx) => {
            const valStr = String(val || '');
            let len = valStr.length;
            // Ignore title rows when calculating column widths
            if (rIdx < 3) {
                len = 10;
            }
            const wch = Math.max(len + 4, 12);
            if (!colWidths[cIdx] || colWidths[cIdx] < wch) {
                colWidths[cIdx] = wch;
            }
        });
    });

    ws['!cols'] = colWidths.map(w => ({ wch: w }));
    return ws;
}

export async function exportDashboardToExcel(period = 'all', customStart = null, customEnd = null) {
    const XLSX = await import('xlsx')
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
        { 'المقياس': 'إجمالي المبيعات', 'القيمة': `${formatCurrency(metrics.totalSales)}`, 'الوصف': 'مجموع قيم الطلبات الناجحة بالفترة المحددة' },
        { 'المقياس': 'إجمالي الطلبات', 'القيمة': `${metrics.totalOrders} طلب`, 'الوصف': 'عدد الطلبات المسجلة بالفترة المحددة' },
        { 'المقياس': 'إجمالي العملاء الجدد', 'القيمة': `${metrics.totalCustomers} عميل`, 'الوصف': 'العملاء المسجلين بالفترة المحددة' },
        { 'المقياس': 'المنتج الأكثر مبيعاً', 'القيمة': metrics.bestSellerName, 'الوصف': metrics.bestSellerFooter },
        { 'المقياس': 'المنتجات النشطة حالياً', 'القيمة': `${metrics.activeProducts} منتج`, 'الوصف': 'حالة المتجر الحالية' },
        { 'المقياس': 'قيمة المخزون الحالي', 'القيمة': `${formatCurrency(metrics.inventoryValue)}`, 'الوصف': 'إجمالي سعر الكميات المتوفرة بالمخازن' }
    ]

    // Prepare Orders Sheet
    const ordersData = filteredOrders.map(order => ({
        'رقم الطلب': order.order_number || order.id.slice(0, 8),
        'العميل': order.customers?.full_name || 'غير معروف',
        'قيمة الطلب': `${formatCurrency(Number(order.total_amount))}`,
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

    // Prepare Stock Alerts Sheet (qty <= 10)
    const stockAlertsData = tables.products
        .filter(prod => (prod.quantity ?? 0) <= 10)
        .map(prod => ({
            'اسم المنتج': prod.title,
            'العلامة التجارية': prod.brand || '-',
            'الفئة': prod.category || '-',
            'الكمية المتبقية': `${prod.quantity} قطعة`,
            'قيمة المخزون المتبقي': `${formatCurrency(Number(prod.price) * prod.quantity)}`,
            'الحالة': prod.quantity === 0 ? 'نفد من المخزون' : 'مخزون منخفض'
        }))

    // Create Workbook
    const wb = XLSX.utils.book_new()
    
    // Overview Sheet
    const wsOverview = createStyledSheet(
        XLSX,
        'ميلانو لمستحضرات التجميل الفاخرة - نظرة عامة على الأداء',
        overviewData,
        ['المقياس', 'القيمة', 'الوصف'],
        ['المقياس', 'القيمة', 'الوصف']
    )
    XLSX.utils.book_append_sheet(wb, wsOverview, 'نظرة عامة')

    // Orders Sheet
    const wsOrders = createStyledSheet(
        XLSX,
        'ميلانو لمستحضرات التجميل الفاخرة - سجل طلبات العملاء',
        ordersData,
        ['رقم الطلب', 'العميل', 'قيمة الطلب', 'حالة الطلب', 'تاريخ الطلب'],
        ['رقم الطلب', 'العميل', 'قيمة الطلب', 'حالة الطلب', 'تاريخ الطلب']
    )
    XLSX.utils.book_append_sheet(wb, wsOrders, 'سجل الطلبات')

    // Customers Sheet
    const wsCustomers = createStyledSheet(
        XLSX,
        'ميلانو لمستحضرات التجميل الفاخرة - دليل العملاء المسجلين',
        customersData,
        ['الاسم بالكامل', 'البريد الإلكتروني', 'رقم الهاتف', 'تاريخ التسجيل'],
        ['الاسم بالكامل', 'البريد الإلكتروني', 'رقم الهاتف', 'تاريخ التسجيل']
    )
    XLSX.utils.book_append_sheet(wb, wsCustomers, 'قائمة العملاء')

    // Stock Alerts Sheet
    const wsStockAlerts = createStyledSheet(
        XLSX,
        'ميلانو لمستحضرات التجميل الفاخرة - تنبيهات المخزون المنخفض والنفاد',
        stockAlertsData,
        ['اسم المنتج', 'العلامة التجارية', 'الفئة', 'الكمية المتبقية', 'قيمة المخزون المتبقي', 'الحالة'],
        ['اسم المنتج', 'العلامة التجارية', 'الفئة', 'الكمية المتبقية', 'قيمة المخزون المتبقي', 'الحالة']
    )
    XLSX.utils.book_append_sheet(wb, wsStockAlerts, 'تنبيهات المخزون')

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

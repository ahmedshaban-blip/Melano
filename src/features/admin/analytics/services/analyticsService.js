import { supabase } from '../../../../lib/supabaseClient.js'
import { productImageUrlFallback } from '../../../catalog/index.js'

function dateDaysAgo(days) {
    const date = new Date()
    date.setDate(date.getDate() - days)
    date.setHours(0, 0, 0, 0)
    return date
}

function getPeriodRanges(period, customStart = null, customEnd = null) {
    const now = new Date()
    let startDate = null
    let endDate = now

    if (period === '7-days') {
        startDate = dateDaysAgo(6) // today + 6 days ago = 7 days
    } else if (period === '30-days') {
        startDate = dateDaysAgo(29) // today + 29 days ago = 30 days
    } else if (period === 'year') {
        startDate = new Date(now.getFullYear(), 0, 1)
    } else if (period === 'custom' && customStart) {
        startDate = new Date(customStart)
        startDate.setHours(0, 0, 0, 0)
        if (customEnd) {
            const end = new Date(customEnd)
            end.setHours(23, 59, 59, 999)
            endDate = end
        }
    }
    
    return { startDate, endDate }
}

async function fetchAnalyticsTables(startDate, endDate) {
    let productsQuery = supabase.from('products').select('id, title, category, price, image_urls, brand').order('created_at', { ascending: false })
    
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
    let orderItemsData = []

    if (ordersData.length > 0) {
        const orderIds = ordersData.map(o => o.id)
        const { data: orderItemsResponse, error: orderItemsError } = await supabase
            .from('order_items')
            .select('id, order_id, product_id, product_name, unit_price, quantity, image_url')
            .in('order_id', orderIds)
            
        if (orderItemsError) {
            throw orderItemsError
        }
        orderItemsData = orderItemsResponse || []
    }

    return {
        products: productsResponse.data || [],
        customers: customersResponse.data || [],
        orders: ordersData,
        orderItems: orderItemsData,
        wishlistItems: wishlistItemsResponse.data || [],
    }
}

// Arabic Month Names
const ARABIC_MONTHS = [
    'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
    'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
]

// Formatting dates for charts
function formatDateKey(date, formatType) {
    if (formatType === 'day') {
        return new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'short' }).format(date)
    } else if (formatType === 'month') {
        const monthIndex = date.getMonth()
        const year = date.getFullYear()
        return `${ARABIC_MONTHS[monthIndex]} ${year}`
    }
    return ''
}

export async function fetchAnalyticsOverview(period = 'all', customStart = null, customEnd = null) {
    const { startDate, endDate } = getPeriodRanges(period, customStart, customEnd)
    const { products, customers, orders, orderItems, wishlistItems } = await fetchAnalyticsTables(startDate, endDate)

    // Filter orders and customers and wishlist items by date
    const filteredOrders = orders.filter(order => {
        if (!startDate) return true
        const orderDate = new Date(order.placed_at || order.created_at)
        return orderDate >= startDate && orderDate <= endDate
    })

    const filteredCustomers = customers.filter(customer => {
        if (!startDate) return true
        const customerDate = new Date(customer.created_at)
        return customerDate >= startDate && customerDate <= endDate
    })

    const filteredWishlistItems = wishlistItems.filter(item => {
        if (!startDate) return true
        const itemDate = new Date(item.created_at)
        return itemDate >= startDate && itemDate <= endDate
    })

    const orderIdsSet = new Set(filteredOrders.map(o => o.id))
    const filteredOrderItems = orderItems.filter(item => orderIdsSet.has(item.order_id))

    // 1. Compute Top Level Metrics
    const totalSales = filteredOrders.reduce((sum, order) => sum + Number(order.total_amount), 0)
    const totalOrders = filteredOrders.length
    const averageOrderValue = totalOrders > 0 ? totalSales / totalOrders : 0
    const wishlistAdditions = filteredWishlistItems.length
    const loyaltySignups = filteredCustomers.filter(c => c.loyalty_tier).length
    const newCustomers = filteredCustomers.length

    // 2. Compute Sales and Order trends (daily for 7/30 days/custom-short, monthly for year/all/custom-long)
    let formatType = 'month'
    let diffDays = 365
    if (startDate) {
        const diffTime = Math.abs(endDate - startDate)
        diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    }

    if (period === '7-days' || period === '30-days' || (period === 'custom' && diffDays <= 60)) {
        formatType = 'day'
    }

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

    filteredOrders.forEach(order => {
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
    });

    const salesTrends = [...trendsMap.values()].sort((a, b) => a.sortKey - b.sortKey)

    // 3. Category Performance
    // Map products by ID for category lookup
    const productsMap = new Map(products.map(p => [p.id, p]))
    const categoryMap = new Map()

    filteredOrderItems.forEach(item => {
        const prod = productsMap.get(item.product_id)
        const category = prod?.category || 'غير مصنف'
        const revenue = Number(item.unit_price) * item.quantity

        if (categoryMap.has(category)) {
            const catObj = categoryMap.get(category)
            catObj.sales += revenue
            catObj.quantity += item.quantity
        } else {
            categoryMap.set(category, { category, sales: revenue, quantity: item.quantity })
        }
    })

    const categorySales = [...categoryMap.values()].sort((a, b) => b.sales - a.sales)

    // 4. Order Status Distribution
    const statusCounts = {
        new: 0,
        processing: 0,
        completed: 0,
        cancelled: 0,
    }

    filteredOrders.forEach(o => {
        const status = o.status || 'new'
        if (status in statusCounts) {
            statusCounts[status] += 1
        } else {
            statusCounts.new += 1 // fallback
        }
    })

    const orderStatusDistribution = [
        { statusKey: 'new', label: 'جديد', count: statusCounts.new, color: '#E7B7D5' },
        { statusKey: 'processing', label: 'قيد التحضير', count: statusCounts.processing, color: '#415ba4' },
        { statusKey: 'completed', label: 'مكتمل', count: statusCounts.completed, color: '#d279af' },
        { statusKey: 'cancelled', label: 'ملغي', count: statusCounts.cancelled, color: '#ba1a1a' },
    ].map(item => ({
        ...item,
        percentage: totalOrders > 0 ? (item.count / totalOrders) * 100 : 0
    }))

    // 5. Top Products (by quantity and revenue)
    const productSalesMap = new Map()
    filteredOrderItems.forEach(item => {
        const key = item.product_id || item.product_name
        const revenue = Number(item.unit_price) * item.quantity

        if (productSalesMap.has(key)) {
            const prodObj = productSalesMap.get(key)
            prodObj.quantity += item.quantity
            prodObj.revenue += revenue
        } else {
            productSalesMap.set(key, {
                id: item.product_id,
                title: item.product_name,
                imageUrl: item.image_url || productImageUrlFallback(),
                quantity: item.quantity,
                revenue: revenue,
            })
        }
    })

    const topProducts = [...productSalesMap.values()]
        .map(p => {
            const actualProd = p.id ? productsMap.get(p.id) : null
            return {
                ...p,
                category: actualProd?.category || 'غير مصنف',
            }
        })
        .sort((a, b) => b.revenue - a.revenue)
        .slice(0, 5)

    // 6. Top Customers (by total spending)
    const customerMap = new Map()
    filteredOrders.forEach(order => {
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

    const topCustomers = [...customerMap.values()]
        .sort((a, b) => b.totalSpent - a.totalSpent)
        .slice(0, 5)

    // 7. Wishlist Insights
    const wishlistCounts = new Map()
    filteredWishlistItems.forEach(item => {
        const prodId = item.product_id
        if (!prodId) return
        wishlistCounts.set(prodId, (wishlistCounts.get(prodId) || 0) + 1)
    })

    const wishlistInsights = [...wishlistCounts.entries()]
        .map(([productId, count]) => {
            const prod = productsMap.get(productId)
            return {
                id: productId,
                title: prod?.title || 'منتج غير معروف',
                category: prod?.category || 'غير مصنف',
                price: Number(prod?.price || 0),
                wishlistCount: count,
                imageUrl: prod?.image_urls?.[0] || productImageUrlFallback(),
            }
        })
        .sort((a, b) => b.wishlistCount - a.wishlistCount)
        .slice(0, 5)

    // 8. Loyalty Tier Distribution
    // 8. Brand Performance
    const brandMap = new Map()

    filteredOrderItems.forEach(item => {
        const prod = productsMap.get(item.product_id)
        const brand = prod?.brand || 'غير محدد'
        const revenue = Number(item.unit_price) * item.quantity

        if (brandMap.has(brand)) {
            const brandObj = brandMap.get(brand)
            brandObj.sales += revenue
            brandObj.quantity += item.quantity
        } else {
            brandMap.set(brand, { brand, sales: revenue, quantity: item.quantity })
        }
    })

    const totalBrandSales = [...brandMap.values()].reduce((sum, b) => sum + b.sales, 0)
    const brandColors = ['#d279af', '#7c5d6e', '#415ba4', '#b04b86', '#dfc8d7', '#E7B7D5']
    const brandSales = [...brandMap.values()]
        .map((b, idx) => ({
            brand: b.brand,
            sales: b.sales,
            quantity: b.quantity,
            percentage: totalBrandSales > 0 ? (b.sales / totalBrandSales) * 100 : 0,
            color: brandColors[idx % brandColors.length]
        }))
        .sort((a, b) => b.sales - a.sales)

    return {
        metrics: {
            totalSales,
            totalOrders,
            averageOrderValue,
            newCustomers,
            wishlistAdditions,
            loyaltySignups,
        },
        salesTrends,
        categorySales,
        orderStatusDistribution,
        topProducts,
        topCustomers,
        wishlistInsights,
        brandSales,
    }
}

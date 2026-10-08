import { formatCurrency } from '../../../catalog/index.js'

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

export function dashboardActivities(orders, products) {
    return [
        ...orderActivities(orders, 50),
        ...lowStockActivities(products, 30),
        ...productActivities(products, 20),
    ].sort((a, b) => b.timestamp - a.timestamp)
}
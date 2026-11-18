import { formatCurrency } from '../../../catalog/index.js'
import { formatRelativeTime } from './relativeTime.js'

export function lowStockActivities(products, limit = 20) {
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

export function orderActivities(orders, limit = 50) {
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

export function productActivities(products, limit = 20) {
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

import { supabase } from '../lib/supabaseClient.js'
import { formatCurrency, productImageUrlFallback } from './productService.js'

const orderStatusLabels = {
    new: 'جديد',
    processing: 'قيد التنفيذ',
    shipped: 'تم الشحن',
    delivered: 'تم التوصيل',
    cancelled: 'ملغي',
}

function arabicDate(dateValue) {
    return new Intl.DateTimeFormat('ar-EG', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    }).format(new Date(dateValue))
}

function customerAvatarClass(index) {
    const avatarClasses = [
        'bg-secondary-fixed text-on-secondary-fixed',
        'bg-primary-fixed-dim text-on-primary-fixed',
        'bg-surface-dim text-on-surface',
    ]

    return avatarClasses[index % avatarClasses.length]
}

function orderItemFromRow(orderItem) {
    return {
        name: orderItem.product_name,
        meta: `SKU: ${orderItem.product_sku || 'غير محدد'} | الكمية: ${orderItem.quantity}`,
        price: formatCurrency(Number(orderItem.unit_price) * orderItem.quantity),
        imageUrl: orderItem.image_url || productImageUrlFallback(),
    }
}

export function orderFromRow(orderRow, index = 0) {
    const customer = orderRow.customers || {}

    return {
        id: orderRow.order_number,
        rowId: orderRow.id,
        client: customer.full_name || 'عميل غير معروف',
        avatar: customer.avatar_initials || '؟',
        avatarClass: customerAvatarClass(index),
        date: arabicDate(orderRow.placed_at),
        total: formatCurrency(Number(orderRow.total_amount)),
        totalRaw: Number(orderRow.total_amount),
        status: orderRow.status,
        phone: customer.phone || '',
        address: orderRow.shipping_address || '',
        items: orderRow.order_items?.map(orderItemFromRow) || [],
    }
}

export async function orderRows() {
    const { data: orders, error: orderError } = await supabase
        .from('orders')
        .select('*, customers(*), order_items(*)')
        .order('placed_at', { ascending: false })

    if (orderError) {
        throw orderError
    }

    return orders
}

export async function updateOrderStatus(orderId, status) {
    const { error: statusError } = await supabase
        .from('orders')
        .update({ status })
        .eq('id', orderId)

    if (statusError) {
        throw statusError
    }
}

export { orderStatusLabels }

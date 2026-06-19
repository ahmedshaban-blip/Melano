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
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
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
    if (!orderItem) {
        return {
            name: 'منتج غير معروف',
            meta: 'غير محدد',
            price: formatCurrency(0),
            imageUrl: productImageUrlFallback(),
            unitPriceRaw: 0,
            quantity: 0,
        }
    }

    const priceNum = Number(orderItem.unit_price || 0)
    const qty = Number(orderItem.quantity || 0)

    return {
        name: orderItem.product_name || 'منتج غير معروف',
        meta: `SKU: ${orderItem.product_sku || 'غير محدد'} | الكمية: ${qty}`,
        price: formatCurrency(priceNum * qty),
        imageUrl: orderItem.image_url || productImageUrlFallback(),
        unitPriceRaw: priceNum,
        quantity: qty,
    }
}

export function orderFromRow(orderRow, index = 0) {
    if (!orderRow) {
        return {
            id: 'غير معروف',
            rowId: '',
            client: 'عميل غير معروف',
            avatar: '؟',
            avatarClass: customerAvatarClass(index),
            date: 'تاريخ غير معروف',
            total: formatCurrency(0),
            totalRaw: 0,
            subtotal: formatCurrency(0),
            shippingFee: 'مجاني',
            status: 'new',
            phone: '',
            address: '',
            items: [],
        }
    }

    const customer = orderRow.customers || {}
    const totalAmount = Number(orderRow.total_amount || 0)
    const orderItems = orderRow.order_items || []
    
    const itemsSubtotal = orderRow.order_items
        ? orderRow.order_items.reduce((sum, item) => sum + Number(item?.unit_price || 0) * (item?.quantity || 0), 0)
        : totalAmount
        
    const shippingFeeVal = totalAmount - itemsSubtotal

    return {
        id: orderRow.order_number || 'غير معروف',
        rowId: orderRow.id,
        client: customer.full_name || 'عميل غير معروف',
        avatar: customer.avatar_initials || '؟',
        avatarClass: customerAvatarClass(index),
        date: orderRow.placed_at ? arabicDate(orderRow.placed_at) : 'تاريخ غير معروف',
        total: formatCurrency(totalAmount),
        totalRaw: totalAmount,
        subtotal: formatCurrency(itemsSubtotal),
        shippingFee: shippingFeeVal > 0 ? formatCurrency(shippingFeeVal) : 'مجاني',
        status: orderRow.status || 'new',
        phone: customer.phone || '',
        address: orderRow.shipping_address || '',
        items: orderItems.map(orderItemFromRow),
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

export async function createStorefrontOrder({ customerId, shippingAddress, totalAmount, currency, items }) {
    // 1. Generate unique order number (e.g. MLN-100000 to MLN-999999)
    const orderNumber = `MLN-${Math.floor(100000 + Math.random() * 900000)}`

    // 2. Insert order
    const { data: orderData, error: orderError } = await supabase
        .from('orders')
        .insert({
            order_number: orderNumber,
            customer_id: customerId || null,
            status: 'new',
            total_amount: totalAmount,
            currency: currency || 'EGP',
            shipping_address: shippingAddress,
        })
        .select()
        .single()

    if (orderError) {
        throw orderError
    }

    // 3. Insert order items
    const orderItemsPayload = items.map((item) => ({
        order_id: orderData.id,
        product_id: item.productId || null,
        product_name: item.name,
        product_sku: item.sku || null,
        quantity: item.quantity,
        unit_price: item.unitPrice,
        image_url: item.imageUrl || null,
    }))

    const { error: itemsError } = await supabase
        .from('order_items')
        .insert(orderItemsPayload)

    if (itemsError) {
        // Attempt clean up of order if items fail to insert
        await supabase.from('orders').delete().eq('id', orderData.id)
        throw itemsError
    }

    return orderData
}

export { orderStatusLabels }


/**
 * Order data-access layer.
 *
 * Reads go through `orders` (+ `customers`, `order_items` joins) and are
 * mapped to view models by `orderFromRow`. Writes for storefront checkout go
 * exclusively through the `place_storefront_order` RPC, which recomputes all
 * prices server-side — the client never sends totals. Row shapes are
 * documented in `src/types/database.d.ts`.
 *
 * @module services/orderService
 */
import { supabase } from '../../../lib/supabaseClient.js'
import { fetchProductImageUrlMap, formatCurrency, productImageUrlFallback } from '../../catalog/index.js'
import { ORDER_STATUS, ORDER_STATUS_LABELS } from '../constants/orderStatus.js'

const orderStatusLabels = ORDER_STATUS_LABELS

/**
 * Attaches product images to order line items.
 *
 * `order_items.image_url` is a snapshot that older orders never received, so
 * the line items are enriched from the live catalogue in a single batched read
 * (see `fetchProductImageUrlMap`) instead of one query per item. Precedence is
 * live catalogue image → stored snapshot → placeholder, and a failed lookup
 * leaves the rows untouched rather than rejecting.
 *
 * @param {Array<object>} orders Rows shaped like `orders` with nested `order_items`.
 * @returns {Promise<Array<object>>} Orders whose items carry a resolved `image_url`.
 */
export async function withResolvedProductImages(orders) {
    const orderList = Array.isArray(orders) ? orders : []

    if (orderList.length === 0) {
        return orderList
    }

    const productIds = orderList.flatMap(order =>
        (order.order_items || []).map(item => item?.product_id))

    const urlMap = await fetchProductImageUrlMap(productIds)

    if (urlMap.size === 0) {
        return orderList
    }

    return orderList.map(order => ({
        ...order,
        order_items: (order.order_items || []).map(item => ({
            ...item,
            image_url: urlMap.get(item.product_id) || item.image_url || productImageUrlFallback(),
        })),
    }))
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

/**
 * Maps one joined `order_items` row to the order-details view model.
 * @param {import('../../../shared/types/database.js').OrderItemRow | null} orderItem
 */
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
        meta: `الكمية: ${qty}`,
        price: formatCurrency(priceNum * qty),
        imageUrl: orderItem.image_url || productImageUrlFallback(),
        unitPriceRaw: priceNum,
        quantity: qty,
    }
}

/**
 * Maps one joined `orders` row (with `customers` + `order_items`) to the
 * admin/customer order view model shared by the tracker, drawer and details
 * modal. Shipping fee is derived as `total - items subtotal`.
 * @param {import('../../../shared/types/database.js').OrderRow | null} orderRow
 * @param {number} [index=0] Row position, used to rotate avatar classes.
 */
export function orderFromRow(orderRow, index = 0) {
    if (!orderRow) {
        return {
            id: 'غير معروف',
            rowId: '',
            client: 'عميل غير معروف',
            avatar: '؟',
            avatarClass: customerAvatarClass(index),
            date: 'تاريخ غير معروف',
            createdAt: null,
            total: formatCurrency(0),
            totalRaw: 0,
            subtotal: formatCurrency(0),
            shippingFee: 'مجاني',
            status: ORDER_STATUS.NEW,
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
        // Raw ISO timestamp behind `date`. `date` is already a formatted
        // Arabic string, which cannot be re-parsed, so consumers that need the
        // precise date (e.g. AdminOrderDetailsModal) read this instead and fall
        // back to `date` when the row carried no `placed_at`.
        createdAt: orderRow.placed_at || null,
        total: formatCurrency(totalAmount),
        totalRaw: totalAmount,
        subtotal: formatCurrency(itemsSubtotal),
        shippingFee: shippingFeeVal > 0 ? formatCurrency(shippingFeeVal) : 'مجاني',
        status: orderRow.status || ORDER_STATUS.NEW,
        phone: customer.phone || '',
        address: orderRow.shipping_address || '',
        items: orderItems.map(orderItemFromRow),
        // Authoritative amounts persisted by `place_storefront_order`, passed
        // through under their canonical column names so
        // `calculateOrderFinancials` can tell "recorded by the RPC" from
        // "absent, pre-migration row" with no translation layer to drift. The
        // pre-formatted `subtotal`/`shippingFee` display fields above occupy
        // the camelCase names, so these cannot be aliased onto them. Normalised
        // to `null` so a column the row did not select still reads as legacy.
        payment_method: orderRow.payment_method ?? null,
        subtotal_amount: orderRow.subtotal_amount ?? null,
        shipping_fee: orderRow.shipping_fee ?? null,
        cod_fee: orderRow.cod_fee ?? null,
        discount_amount: orderRow.discount_amount ?? null,
    }
}

/**
 * Loads orders (newest first) with customer + items joins for admin, then
 * enriches the line items with product images.
 * Supports optional server-side pagination; without args returns all rows.
 * @param {{ page?: number, pageSize?: number }} [args={}]
 * @returns {Promise<import('../../../shared/types/database.js').OrderRow[] | { orders: import('../../../shared/types/database.js').OrderRow[], total: number }>}
 */
export async function orderRows({ page, pageSize } = {}) {
    // Server-side pagination (mirrors searchProductsByTitle page/pageSize pattern).
    if (Number.isInteger(page) && Number.isInteger(pageSize) && pageSize > 0) {
        const from = page * pageSize
        const to = from + pageSize - 1
        const { data: orders, error: orderError, count } = await supabase
            .from('orders')
            .select('*, customers(*), order_items(*)', { count: 'exact' })
            .order('created_at', { ascending: false })
            .range(from, to)

        if (orderError) {
            throw orderError
        }

        const totalCount = count ?? (orders || []).length
        return {
            rows: await withResolvedProductImages(orders || []),
            totalCount,
            hasMore: from + (orders || []).length < totalCount,
        }
    }

    const { data: orders, error: orderError } = await supabase
        .from('orders')
        .select('*, customers(*), order_items(*)')
        .order('created_at', { ascending: false })

    if (orderError) {
        throw orderError
    }

    return withResolvedProductImages(orders || [])
}

/**
 * Updates an order's status (admin only — enforced by RLS + app boundary).
 * @param {string} orderId
 * @param {import('../../../shared/types/database.js').OrderStatus | string} status
 * @returns {Promise<void>}
 */
export async function updateOrderStatus(orderId, status) {
    const { error: statusError } = await supabase
        .from('orders')
        .update({ status })
        .eq('id', orderId)

    if (statusError) {
        throw statusError
    }
}

/**
 * Creates a storefront order via the `place_storefront_order` RPC.
 * Security: only product ids + quantities are sent; unit prices, shipping,
 * COD fee and the grand total are recomputed server-side from `products`
 * and `settings`, so client-side tampering cannot change what is charged.
 * @param {import('../../../shared/types/database.js').PlaceStorefrontOrderArgs} args
 * @returns {Promise<import('../../../shared/types/database.js').OrderRow>} The created order row.
 */
export async function createStorefrontOrder({ customerId, shippingAddress, items, paymentMethod }) {
    // Security: order totals and unit prices are recomputed server-side by
    // place_storefront_order(). The client sends only product ids + quantities.
    const itemsPayload = items.map((item) => ({
        product_id: item.productId,
        quantity: item.quantity,
    }));

    const { data: orderData, error } = await supabase.rpc('place_storefront_order', {
        p_customer_id: customerId || null,
        p_shipping_address: shippingAddress,
        p_payment_method: paymentMethod || 'cash',
        p_items: itemsPayload,
    })

    if (error) {
        throw error
    }

    return orderData
}

export { orderStatusLabels }


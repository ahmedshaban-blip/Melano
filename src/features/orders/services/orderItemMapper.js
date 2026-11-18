import { formatCurrency, productImageUrlFallback } from '../../catalog/index.js'

/**
 * Maps one joined `order_items` row to the order-details view model.
 * @param {import('../../../shared/types/database.js').OrderItemRow | null} orderItem
 */
export function orderItemFromRow(orderItem) {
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

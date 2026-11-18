import { fetchProductImageUrlMap, productImageUrlFallback } from '../../catalog/index.js'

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

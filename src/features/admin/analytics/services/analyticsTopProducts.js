import { productImageUrlFallback } from '../../../catalog/index.js'

/**
 * Best sellers, highest revenue first. The image comes from the live catalogue
 * row and only falls back to the item's snapshot when the product has since
 * been deleted or has no image left.
 *
 * @module services/analyticsTopProducts
 */

/**
 * @param {Array<object>} orderItems
 * @param {Map<string, object>} productsMap
 * @returns {Array<object>} Up to 5 entries.
 */
export function buildTopProducts(orderItems, productsMap) {
    const productSalesMap = new Map()

    orderItems.forEach(item => {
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

    return [...productSalesMap.values()]
        .map(p => {
            const actualProd = p.id ? productsMap.get(p.id) : null
            return {
                ...p,
                category: actualProd?.category || 'غير مصنف',
                // Line items rarely carry a snapshot, so prefer the live
                // catalogue image and keep the snapshot as the fallback.
                imageUrl: actualProd?.image_urls?.[0] || p.imageUrl,
            }
        })
        .sort((a, b) => b.revenue - a.revenue)
        .slice(0, 5)
}

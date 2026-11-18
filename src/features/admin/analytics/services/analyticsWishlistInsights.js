import { productImageUrlFallback } from '../../../catalog/index.js'

/**
 * Most wishlisted products for the period, highest count first.
 *
 * @module services/analyticsWishlistInsights
 */

/**
 * @param {Array<object>} wishlistItems
 * @param {Map<string, object>} productsMap
 * @returns {Array<object>} Up to 5 entries.
 */
export function buildWishlistInsights(wishlistItems, productsMap) {
    const wishlistCounts = new Map()

    wishlistItems.forEach(item => {
        const prodId = item.product_id
        if (!prodId) return
        wishlistCounts.set(prodId, (wishlistCounts.get(prodId) || 0) + 1)
    })

    return [...wishlistCounts.entries()]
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
}

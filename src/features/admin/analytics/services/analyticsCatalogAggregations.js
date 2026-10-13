import { productImageUrlFallback } from '../../../catalog/index.js'

/**
 * Catalogue-dimension aggregations: revenue grouped by category and brand,
 * plus the product-level leaderboards (best sellers, most wishlisted).
 *
 * Line items only carry ids and denormalised names, so `productsMap` supplies
 * the current category/brand/title for display.
 *
 * @module services/analyticsCatalogAggregations
 */

const BRAND_COLORS = ['#d279af', '#7c5d6e', '#415ba4', '#b04b86', '#dfc8d7', '#E7B7D5']

/**
 * @param {Array<object>} products
 * @returns {Map<string, object>} Product id -> product row.
 */
export function buildProductsMap(products) {
    return new Map(products.map(p => [p.id, p]))
}

/**
 * Revenue and units sold per product category, highest revenue first.
 * @param {Array<object>} orderItems
 * @param {Map<string, object>} productsMap
 * @returns {Array<{ category: string, sales: number, quantity: number }>}
 */
export function buildCategorySales(orderItems, productsMap) {
    const categoryMap = new Map()

    orderItems.forEach(item => {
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

    return [...categoryMap.values()].sort((a, b) => b.sales - a.sales)
}

/**
 * Revenue share per brand, highest revenue first. Palette index follows
 * insertion order, so brand colours stay stable between renders.
 * @param {Array<object>} orderItems
 * @param {Map<string, object>} productsMap
 * @returns {Array<{ brand: string, sales: number, quantity: number, percentage: number, color: string }>}
 */
export function buildBrandSales(orderItems, productsMap) {
    const brandMap = new Map()

    orderItems.forEach(item => {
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

    return [...brandMap.values()]
        .map((b, idx) => ({
            brand: b.brand,
            sales: b.sales,
            quantity: b.quantity,
            percentage: totalBrandSales > 0 ? (b.sales / totalBrandSales) * 100 : 0,
            color: BRAND_COLORS[idx % BRAND_COLORS.length]
        }))
        .sort((a, b) => b.sales - a.sales)
}

/**
 * Best sellers, highest revenue first. The image comes from the live catalogue
 * row and only falls back to the item's snapshot when the product has since
 * been deleted or has no image left.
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

/**
 * Most wishlisted products for the period, highest count first.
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

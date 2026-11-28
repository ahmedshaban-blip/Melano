import { imageUrlFromProduct } from './productMappingPrimitives.js'

/**
 * Maps a product row to the storefront card view model.
 * @param {import('../../../shared/types/database.js').ProductRow} productRow
 */
export function productCardFromRow(productRow) {
    const price = Number(productRow.price)
    const originalPrice = productRow.original_price ? Number(productRow.original_price) : null
    const hasDiscount = originalPrice && originalPrice > price

    return {
        id: productRow.id,
        slug: productRow.slug || null,
        brand: productRow.brand,
        title: productRow.title,
        price,
        originalPrice: hasDiscount ? originalPrice : null,
        imageUrl: imageUrlFromProduct(productRow),
        imageAlt: productRow.title,
        badge: productRow.tags?.[0] || null,
        description: productRow.description || null,
        discountPercent: hasDiscount ? Math.round(((originalPrice - price) / originalPrice) * 100) : null,
    }
}

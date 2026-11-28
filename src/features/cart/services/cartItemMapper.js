/**
 * Shared cart-line row mapper.
 *
 * Every cart read/write joins `products(*)` and maps through `cartItemFromRow`
 * so callers always receive the same shape, whether the line was just written
 * or loaded for the whole cart.
 *
 * @module services/cart/cartItemMapper
 */
import { productImageUrlFallback } from '../../catalog/index.js'

/**
 * @param {import('../../../shared/types/database.js').CartRow} row
 * @returns {{ id: string, productId: string, quantity: number, selected: boolean, product: object | null }}
 */
export function cartItemFromRow(row) {
    return {
        id: row.id,
        productId: row.product_id,
        quantity: row.quantity,
        selected: row.selected,
        product: row.products
            ? {
                id: row.products.id,
                slug: row.products.slug || null,
                title: row.products.title,
                brand: row.products.brand,
                price: Number(row.products.price),
                imageUrl: row.products.image_urls?.[0] || productImageUrlFallback(),
                imageAlt: row.products.title,
                quantity: Number(row.products.quantity || 0),
            }
            : null,
    }
}

/**
 * Cart line persistence against the `cart` table.
 *
 * Every read/write joins the product row (`products(*)`) and maps it through
 * `cartItemFromRow` so callers always receive the same shape, whether the line
 * was just written or loaded for the whole cart.
 *
 * @module services/cartItemsService
 */
import { supabase } from '../../../lib/supabaseClient.js'
import { productImageUrlFallback } from '../../catalog/index.js'

/**
 * @param {import('../../../shared/types/database.js').CartRow} row
 * @returns {{ id: string, productId: string, quantity: number, selected: boolean, product: object | null }}
 */
function cartItemFromRow(row) {
    return {
        id: row.id,
        productId: row.product_id,
        quantity: row.quantity,
        selected: row.selected,
        product: row.products
            ? {
                id: row.products.id,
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

/**
 * Applies a partial patch to one cart line and returns the updated line.
 * @param {string} itemId Cart row id.
 * @param {{ quantity?: number, selected?: boolean }} patch
 * @returns {Promise<{ id: string, productId: string, quantity: number, selected: boolean, product: object | null }>}
 */
async function updateCartLine(itemId, patch) {
    const { data, error } = await supabase
        .from('cart')
        .update(patch)
        .eq('id', itemId)
        .select('*, products(*)')
        .single()

    if (error) {
        throw error
    }

    return cartItemFromRow(data)
}

/**
 * Loads the user's cart with joined product rows, newest first.
 * @param {string} userId
 * @returns {Promise<Array<{ id: string, productId: string, quantity: number, selected: boolean, product: object | null }>>}
 */
export async function fetchCartItems(userId) {
    const { data, error } = await supabase
        .from('cart')
        .select('*, products(*)')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })

    if (error) {
        throw error
    }

    return (data || []).map(cartItemFromRow)
}

/**
 * Adds a product to the cart (merging with an existing line). Validates the
 * product is active and that the merged quantity fits available stock.
 * @param {{ userId: string, productId: string, quantity?: number }} args
 * @throws {Error} When the product is unavailable or stock is exceeded.
 */
export async function addCartItem({ userId, productId, quantity = 1 }) {
    const { data: product, error: productError } = await supabase
        .from('products')
        .select('quantity, status')
        .eq('id', productId)
        .single()

    if (productError) {
        throw productError
    }

    if (!product || product.status !== 'نشط') {
        throw new Error('المنتج غير متوفر حالياً.')
    }

    if (product.quantity <= 0) {
        throw new Error('المنتج نفد من المخزون.')
    }

    const { data: existing, error: fetchError } = await supabase
        .from('cart')
        .select('id, quantity')
        .eq('user_id', userId)
        .eq('product_id', productId)
        .maybeSingle()

    if (fetchError) {
        throw fetchError
    }

    if (existing) {
        const targetQuantity = existing.quantity + quantity
        if (targetQuantity > product.quantity) {
            throw new Error(`الكمية الإجمالية في العربة (${targetQuantity}) تتجاوز المخزون المتاح (${product.quantity}).`)
        }

        return updateCartLine(existing.id, { quantity: targetQuantity })
    }

    if (quantity > product.quantity) {
        throw new Error(`الكمية المطلوبة (${quantity}) تتجاوز المخزون المتاح (${product.quantity}).`)
    }

    const { data, error } = await supabase
        .from('cart')
        .insert({
            user_id: userId,
            product_id: productId,
            quantity,
            selected: true,
        })
        .select('*, products(*)')
        .single()

    if (error) {
        throw error
    }

    return cartItemFromRow(data)
}

/**
 * Sets a cart line quantity (clamped to a minimum of 1).
 * @param {string} itemId Cart row id.
 * @param {number} quantity Desired quantity.
 */
export async function updateCartItemQuantity(itemId, quantity) {
    return updateCartLine(itemId, { quantity: Math.max(1, quantity) })
}

/**
 * Toggles whether a cart line is selected for checkout.
 * @param {string} itemId Cart row id.
 * @param {boolean} selected New selection state.
 */
export async function setCartItemSelection(itemId, selected) {
    return updateCartLine(itemId, { selected })
}

/**
 * Deletes a single cart line.
 * @param {string} itemId Cart row id.
 * @returns {Promise<string>} The deleted id.
 */
export async function removeCartItem(itemId) {
    const { error } = await supabase.from('cart').delete().eq('id', itemId)

    if (error) {
        throw error
    }

    return itemId
}

/**
 * Deletes all cart lines for a user (used after a successful order).
 * @param {string} userId
 * @returns {Promise<void>}
 */
export async function clearCart(userId) {
    const { error } = await supabase.from('cart').delete().eq('user_id', userId)

    if (error) {
        throw error
    }
}
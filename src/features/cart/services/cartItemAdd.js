/**
 * Adds a product to the cart, merging with an existing line and validating that
 * the product is active and that the merged quantity fits available stock.
 *
 * @module services/cart/cartItemAdd
 */
import { supabase } from '../../../lib/supabaseClient.js'
import { cartItemFromRow } from './cartItemMapper.js'
import { updateCartLine } from './cartItemMutations.js'

/**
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

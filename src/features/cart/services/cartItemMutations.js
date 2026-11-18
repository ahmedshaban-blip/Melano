/**
 * Writes for a single cart line (quantity, selection) plus line/user deletes.
 *
 * @module services/cart/cartItemMutations
 */
import { supabase } from '../../../lib/supabaseClient.js'
import { cartItemFromRow } from './cartItemMapper.js'

/**
 * Applies a partial patch to one cart line and returns the updated line.
 * @param {string} itemId Cart row id.
 * @param {{ quantity?: number, selected?: boolean }} patch
 * @returns {Promise<{ id: string, productId: string, quantity: number, selected: boolean, product: object | null }>}
 */
export async function updateCartLine(itemId, patch) {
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

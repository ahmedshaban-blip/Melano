/**
 * Reads for the user's cart with joined product rows.
 *
 * @module services/cart/cartItemQueries
 */
import { supabase } from '../../../lib/supabaseClient.js'
import { cartItemFromRow } from './cartItemMapper.js'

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

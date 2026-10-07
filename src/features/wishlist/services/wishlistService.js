import { supabase } from '../../../lib/supabaseClient.js'
import { productCardFromRow } from '../../catalog/index.js'

export async function addWishlistItem({ productId, userId }) {
    const { data: wishlistItem, error: wishlistError } = await supabase
        .from('wishlist_items')
        .upsert(
            { product_id: productId, user_id: userId },
            { onConflict: 'user_id,product_id' },
        )
        .select('id, product_id')
        .single()

    if (wishlistError) {
        throw wishlistError
    }

    return wishlistItem
}

export async function wishlistProductIds(userId) {
    const { data: wishlistItems, error: wishlistError } = await supabase
        .from('wishlist_items')
        .select('product_id')
        .eq('user_id', userId)

    if (wishlistError) {
        throw wishlistError
    }

    return wishlistItems.map((item) => item.product_id)
}

export async function wishlistProducts(userId) {
    const { data: wishlistItems, error: wishlistError } = await supabase
        .from('wishlist_items')
        .select('created_at, products(*)')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })

    if (wishlistError) {
        throw wishlistError
    }

    return wishlistItems
        .map((item) => item.products)
        .filter(Boolean)
        .map(productCardFromRow)
}
export async function removeWishlistItem({ productId, userId }) {
    const { error } = await supabase
        .from('wishlist_items')
        .delete()
        .eq('product_id', productId)
        .eq('user_id', userId)

    if (error) {
        throw error
    }
}

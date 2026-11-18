import { supabase } from '../../../lib/supabaseClient.js'

/**
 * Applies a percentage discount across products (original preserved for undo).
 * @param {string[]} productIds
 * @param {number} percentage
 * @returns {Promise<void>}
 */
export async function applyBulkDiscount(productIds, percentage) {
    if (!productIds || productIds.length === 0) return

    const { data: targetProducts, error: fetchError } = await supabase
        .from('products')
        .select('id, price, original_price')
        .in('id', productIds)

    if (fetchError) {
        throw fetchError
    }

    const updates = targetProducts.map((p) => {
        const basePrice = p.original_price ? Number(p.original_price) : Number(p.price)
        const discountedPrice = Math.max(1, Math.round(basePrice * (1 - percentage / 100)))
        return {
            id: p.id,
            price: discountedPrice,
            original_price: basePrice,
        }
    })

    const updatePromises = updates.map((u) =>
        supabase
            .from('products')
            .update({ price: u.price, original_price: u.original_price })
            .eq('id', u.id)
    )

    const results = await Promise.all(updatePromises)
    const firstError = results.find((r) => r.error)?.error
    if (firstError) {
        throw firstError
    }
}

/**
 * Clears discounts set by `applyBulkDiscount` (price returns to original).
 * @param {string[]} productIds
 * @returns {Promise<void>}
 */
export async function clearBulkDiscounts(productIds) {
    if (!productIds || productIds.length === 0) return

    const { data: targetProducts, error: fetchError } = await supabase
        .from('products')
        .select('id, price, original_price')
        .in('id', productIds)
        .not('original_price', 'is', null)

    if (fetchError) {
        throw fetchError
    }

    if (!targetProducts || targetProducts.length === 0) return

    const updatePromises = targetProducts.map((p) =>
        supabase
            .from('products')
            .update({ price: Number(p.original_price), original_price: null })
            .eq('id', p.id)
    )

    const results = await Promise.all(updatePromises)
    const firstError = results.find((r) => r.error)?.error
    if (firstError) {
        throw firstError
    }
}

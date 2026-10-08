import { supabase } from '../../../lib/supabaseClient.js'

/**
 * Removes a discount: price returns to the original, the discounted price is
 * stashed in `previous_discounted_price` for one-click reapply.
 * @param {string} productId
 * @param {number | string} originalPrice
 * @param {number | string} currentDiscountPrice
 */
export async function resetProductDiscount(productId, originalPrice, currentDiscountPrice) {
    let numericPrice = typeof originalPrice === 'number' ? originalPrice : Number(originalPrice)
    let currentPriceVal = typeof currentDiscountPrice === 'number' ? currentDiscountPrice : Number(currentDiscountPrice)

    if (isNaN(numericPrice) || !numericPrice || isNaN(currentPriceVal) || !currentPriceVal) {
        const { data: prod, error: fetchErr } = await supabase
            .from('products')
            .select('price, original_price')
            .eq('id', productId)
            .single()

        if (fetchErr || !prod?.original_price) {
            throw new Error(fetchErr?.message || 'تعذر تحديد السعر الأصلي للمنتج.')
        }
        numericPrice = Number(prod.original_price)
        currentPriceVal = Number(prod.price)
    }

    const updatePayload = {
        price: numericPrice,
        original_price: null,
        previous_discounted_price: currentPriceVal,
    }

    let { data: updatedProduct, error } = await supabase
        .from('products')
        .update(updatePayload)
        .eq('id', productId)
        .select()
        .single()

    if (error && error.message?.includes('previous_discounted_price')) {
        delete updatePayload.previous_discounted_price
        const retry = await supabase
            .from('products')
            .update(updatePayload)
            .eq('id', productId)
            .select()
            .single()
        updatedProduct = retry.data
        error = retry.error
    }

    if (error) {
        throw error
    }

    return updatedProduct
}

/**
 * Reapplies a previously reset discount from `previous_discounted_price`.
 * @param {string} productId
 * @param {number | string} previousDiscountPrice
 * @param {number | string} currentPrice
 */
export async function reapplyProductDiscount(productId, previousDiscountPrice, currentPrice) {
    let targetPrice = typeof previousDiscountPrice === 'number' ? previousDiscountPrice : Number(previousDiscountPrice)
    let baselinePrice = typeof currentPrice === 'number' ? currentPrice : Number(currentPrice)

    if (isNaN(targetPrice) || !targetPrice || isNaN(baselinePrice) || !baselinePrice) {
        const { data: prod, error: fetchErr } = await supabase
            .from('products')
            .select('price, previous_discounted_price')
            .eq('id', productId)
            .single()

        if (fetchErr || !prod?.previous_discounted_price) {
            throw new Error(fetchErr?.message || 'تعذر تحديد خصم المنتج السابق.')
        }
        targetPrice = Number(prod.previous_discounted_price)
        baselinePrice = Number(prod.price)
    }

    const updatePayload = {
        price: targetPrice,
        original_price: baselinePrice,
        previous_discounted_price: null,
    }

    let { data: updatedProduct, error } = await supabase
        .from('products')
        .update(updatePayload)
        .eq('id', productId)
        .select()
        .single()

    if (error && error.message?.includes('previous_discounted_price')) {
        delete updatePayload.previous_discounted_price
        const retry = await supabase
            .from('products')
            .update(updatePayload)
            .eq('id', productId)
            .select()
            .single()
        updatedProduct = retry.data
        error = retry.error
    }

    if (error) {
        throw error
    }

    return updatedProduct
}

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

/**
 * Sets a single product's discount price, keeping `original_price` only when
 * it is genuinely above the new price.
 * @param {string} productId
 * @param {number | string} newPrice
 * @param {number | string | null} originalPrice
 */
export async function updateProductDiscount(productId, newPrice, originalPrice) {
    const priceVal = Number(newPrice)
    const origPriceVal = originalPrice ? Number(originalPrice) : null

    const payload = {
        price: priceVal,
        original_price: (origPriceVal && origPriceVal > priceVal) ? origPriceVal : null,
        previous_discounted_price: null,
    }

    let { data: updatedProduct, error } = await supabase
        .from('products')
        .update(payload)
        .eq('id', productId)
        .select()
        .single()

    if (error && error.message?.includes('previous_discounted_price')) {
        delete payload.previous_discounted_price
        const retry = await supabase
            .from('products')
            .update(payload)
            .eq('id', productId)
            .select()
            .single()
        updatedProduct = retry.data
        error = retry.error
    }

    if (error) {
        throw error
    }

    return updatedProduct
}

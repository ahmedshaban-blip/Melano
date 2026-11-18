import { supabase } from '../../../lib/supabaseClient.js'
import { updateProductWithDiscountRetry } from './productDiscountUpdateRetry.js'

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

    return updateProductWithDiscountRetry(productId, updatePayload)
}

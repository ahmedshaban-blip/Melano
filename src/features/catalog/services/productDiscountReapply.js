import { supabase } from '../../../lib/supabaseClient.js'
import { updateProductWithDiscountRetry } from './productDiscountUpdateRetry.js'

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

    return updateProductWithDiscountRetry(productId, updatePayload)
}

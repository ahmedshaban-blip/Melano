import { updateProductWithDiscountRetry } from './productDiscountUpdateRetry.js'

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

    return updateProductWithDiscountRetry(productId, payload)
}

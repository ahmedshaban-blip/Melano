import { paymentMethodLabel, sumLineTotals, toAmount, storedPaymentMethod } from './orderFinancialHelpers.js'

/**
 * Modern path: the RPC already charged these amounts, so they are reported
 * exactly as persisted and nothing is derived from them.
 *
 * `subtotal_amount` wins over recomputing `sum(unitPrice * quantity)` because
 * the stored figure is what was actually billed; the recompute stays as a
 * safety net should `subtotal_amount` ever be non-numeric.
 *
 * @param {object} order Order row or view model with all four columns set.
 * @param {Array<object>} items Normalised line items.
 * @param {number} grandTotal Charged grand total.
 * @returns {object} Financial breakdown.
 */
function financialsFromStoredBreakdown(order, items, grandTotal) {
  const isCashOnDelivery = storedPaymentMethod(order) === 'cash'

  return {
    subtotal: toAmount(order.subtotal_amount, sumLineTotals(items)),
    shippingFee: toAmount(order.shipping_fee, 0),
    codFee: toAmount(order.cod_fee, 0),
    discount: toAmount(order.discount_amount, 0),
    grandTotal,
    isCashOnDelivery,
    paymentMethodLabel: paymentMethodLabel(isCashOnDelivery),
    items,
  }
}

export { financialsFromStoredBreakdown }

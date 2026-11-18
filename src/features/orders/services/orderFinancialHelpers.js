import { COD_LABEL, WALLET_LABEL } from './orderFinancialConfig.js'

function sumLineTotals(items) {
  return items.reduce((sum, item) => sum + item.lineTotal, 0)
}

function paymentMethodLabel(isCashOnDelivery) {
  return isCashOnDelivery ? COD_LABEL : WALLET_LABEL
}

/**
 * Coerces a stored column to a number, falling back when it is absent or
 * non-numeric.
 */
function toAmount(value, fallback) {
  const amount = Number(value)
  return Number.isFinite(amount) ? amount : fallback
}

/**
 * Reads the persisted payment method. `orders.payment_method` is `NOT NULL`
 * and was backfilled by migration, so this resolves for every real row; the
 * camelCase alias exists only because `orderFromRow` view models may carry it.
 */
function storedPaymentMethod(order) {
  return order.payment_method ?? order.paymentMethod ?? null
}

/**
 * True only when the RPC persisted a complete breakdown for this order.
 *
 * All four columns must be non-null, and the check is deliberately null-based
 * rather than truthiness-based: `0` is a real recorded amount (free shipping,
 * a waived COD fee, no offer discount) and must never be mistaken for "not
 * recorded". Any null means a row written before the columns existed, which is
 * the only case the inference path is allowed to touch.
 *
 * @param {object} order Order row or `orderFromRow` view model.
 * @returns {boolean}
 */
function hasStoredBreakdown(order) {
  return (
    order.subtotal_amount != null &&
    order.shipping_fee != null &&
    order.cod_fee != null &&
    order.discount_amount != null
  )
}

export { paymentMethodLabel, toAmount, storedPaymentMethod, hasStoredBreakdown, sumLineTotals }

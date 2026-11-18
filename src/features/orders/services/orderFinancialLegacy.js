import { DEFAULT_FINANCIAL_SETTINGS } from './orderFinancialConfig.js'
import { paymentMethodLabel, sumLineTotals, toAmount, storedPaymentMethod } from './orderFinancialHelpers.js'

/**
 * Legacy path only: reconstruct fees from the unexplained gap between the
 * grand total and the item subtotal, using the current store settings.
 *
 * This is a heuristic and is scoped to rows written before the breakdown
 * columns existed, where no authoritative record survives. A negative `diff`
 * (charged below the item subtotal) is a data inconsistency, not an offer
 * discount — there is no coupon engine, and product discounts are already baked
 * into `products.price` — so `discount` is never derived here. It stays sourced
 * from `discount_amount` alone.
 *
 * @param {object} order Legacy order row or view model.
 * @param {Array<object>} items Normalised line items.
 * @param {number} grandTotal Charged grand total.
 * @param {{ shippingFee: number, codFee: number }} settings Current store settings.
 * @returns {object} Financial breakdown.
 */
function inferLegacyFinancials(order, items, grandTotal, settings) {
  const subtotal = sumLineTotals(items)
  const diff = grandTotal - subtotal

  const dbShipping = Number(settings.shippingFee || DEFAULT_FINANCIAL_SETTINGS.shippingFee)
  const dbCod = Number(settings.codFee || DEFAULT_FINANCIAL_SETTINGS.codFee)

  // The stored method decides whenever one exists. The guess below is the only
  // fallback: it fires solely when no method is recorded *and* the gap is
  // exactly shipping + COD, i.e. positive evidence a COD surcharge was charged.
  // Address text is never sniffed — it is customer-authored prose, so matching
  // "كاش"/"cash"/"عند الاستلام" could only produce false positives.
  const storedMethod = storedPaymentMethod(order)
  const isCashOnDelivery = storedMethod
    ? storedMethod === 'cash'
    : diff > 0 && Math.abs(diff - (dbShipping + dbCod)) < 0.01

  let shippingFee = 0
  let codFee = 0

  if (diff > 0) {
    if (Math.abs(diff - (dbShipping + dbCod)) < 0.01) {
      shippingFee = dbShipping
      codFee = dbCod
    } else if (Math.abs(diff - dbShipping) < 0.01) {
      shippingFee = dbShipping
      if (isCashOnDelivery) {
        codFee = dbCod
      }
    } else if (Math.abs(diff - dbCod) < 0.01) {
      codFee = dbCod
    } else if (isCashOnDelivery && diff > dbCod) {
      codFee = dbCod
      shippingFee = diff - dbCod
    } else {
      shippingFee = diff
    }
  } else if (isCashOnDelivery) {
    codFee = dbCod
  }

  return {
    subtotal,
    shippingFee,
    codFee,
    discount: toAmount(order.discount_amount, 0),
    grandTotal,
    isCashOnDelivery,
    paymentMethodLabel: paymentMethodLabel(isCashOnDelivery),
    items,
  }
}

export { inferLegacyFinancials }

/**
 * Single source of truth for an order's financial breakdown.
 *
 * `place_storefront_order` recomputes every amount server-side and persists it
 * on the `orders` row, so for any order placed after that RPC the stored
 * columns *are* the invoice and are rendered verbatim. Only rows that predate
 * the breakdown columns fall back to inferring fees from the gap between the
 * grand total and the item subtotal.
 *
 * Row shapes are documented in `src/shared/types/database.d.ts`.
 *
 * @module services/orderFinancialsService
 */
import { fetchShippingFee, fetchCodFee } from '../../cart/index.js'
import { productImageUrlFallback } from '../../catalog/index.js'

const DEFAULT_FINANCIAL_SETTINGS = { shippingFee: 50, codFee: 15 }

const COD_LABEL = 'الدفع عند الاستلام (كاش)'
const WALLET_LABEL = 'محفظة إلكترونية / إنستا باي'

export async function fetchOrderFinancialSettings() {
  try {
    const [shippingFee, codFee] = await Promise.all([
      fetchShippingFee().catch(() => 50),
      fetchCodFee().catch(() => 15),
    ])
    return { shippingFee, codFee }
  } catch {
    return { shippingFee: 50, codFee: 15 }
  }
}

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

/**
 * Produces the financial breakdown rendered by the customer order tracker, the
 * admin order drawer and the admin order details modal.
 *
 * Orders placed after the RPC change report their persisted breakdown
 * verbatim; only pre-migration rows are reconstructed by inference.
 *
 * @param {import('../../../shared/types/database.js').OrderRow | object | null} order
 *   Order row or `orderFromRow` view model.
 * @param {{ shippingFee: number, codFee: number }} [settings=DEFAULT_FINANCIAL_SETTINGS]
 *   Current store shipping/COD fees, used only by the legacy inference path.
 * @returns {{
 *   subtotal: number, shippingFee: number, codFee: number, discount: number,
 *   grandTotal: number, isCashOnDelivery: boolean, paymentMethodLabel?: string,
 *   items: Array<object>
 * }}
 */
export function calculateOrderFinancials(order, settings = DEFAULT_FINANCIAL_SETTINGS) {
  if (!order) {
    return {
      subtotal: 0,
      shippingFee: 0,
      codFee: 0,
      discount: 0,
      grandTotal: 0,
      isCashOnDelivery: false,
      items: [],
    }
  }

  const rawItems = order.order_items || order.items || []
  const grandTotal = Number(order.total_amount ?? order.totalRaw ?? order.totalAmount ?? 0)

  const items = rawItems.map((item) => {
    const qty = Number(item.quantity || 1)
    const unitPrice = Number(item.unit_price ?? item.unitPriceRaw ?? item.unitPrice ?? item.price ?? 0)
    return {
      id: item.id || item.product_id || item.productId,
      name: item.product_name || item.name || item.title || 'منتج',
      quantity: qty,
      unitPrice,
      lineTotal: qty * unitPrice,
      imageUrl: item.image_url || item.imageUrl || productImageUrlFallback(),
    }
  })

  return hasStoredBreakdown(order)
    ? financialsFromStoredBreakdown(order, items, grandTotal)
    : inferLegacyFinancials(order, items, grandTotal, settings)
}
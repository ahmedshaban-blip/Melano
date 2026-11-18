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
import { productImageUrlFallback } from '../../catalog/index.js'
import { DEFAULT_FINANCIAL_SETTINGS } from './orderFinancialConfig.js'
import { hasStoredBreakdown } from './orderFinancialHelpers.js'
import { financialsFromStoredBreakdown } from './orderFinancialStored.js'
import { inferLegacyFinancials } from './orderFinancialLegacy.js'

export { fetchOrderFinancialSettings } from './orderFinancialSettings.js'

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

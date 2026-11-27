import { DEFAULT_MIN_STOCK, formatCurrency, imageUrlFromProduct, productStatus } from './productMappingPrimitives.js'

/**
 * Maps a product row to the admin dashboard spotlight view model.
 * @param {import('../../../shared/types/database.js').ProductRow} productRow
 * @param {number} [storeMinStockLevel]
 */
export function dashboardProductFromRow(productRow, storeMinStockLevel = DEFAULT_MIN_STOCK) {
  const status = productStatus(productRow, storeMinStockLevel)

  return {
    id: productRow.id,
    title: productRow.title,
    price: formatCurrency(Number(productRow.price)),
    status,
    statusClass: status === 'مخزون منخفض' ? 'status-low' : 'status-available',
    actionText: status === 'مخزون منخفض' ? 'إعادة طلب المخزون' : 'مستويات المخزون',
    imageUrl: imageUrlFromProduct(productRow),
    quantity: productRow.quantity ?? 0,
  }
}

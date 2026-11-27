import {
  DEFAULT_MIN_STOCK,
  discountLabel,
  formatCurrency,
  imageUrlFromProduct,
  productStatus,
} from './productMappingPrimitives.js'

/**
 * Maps a product row to the admin inventory-table view model.
 * @param {import('../../../shared/types/database.js').ProductRow} productRow
 * @param {number} [storeMinStockLevel]
 */
export function inventoryProductFromRow(productRow, storeMinStockLevel = DEFAULT_MIN_STOCK) {
  const originalPrice = productRow.original_price ? Number(productRow.original_price) : null
  const previousDiscountPrice = productRow.previous_discounted_price
    ? Number(productRow.previous_discounted_price)
    : null
  const currentPrice = Number(productRow.price)
  const hasDiscount = Boolean(originalPrice && originalPrice > currentPrice)
  const canReapplyDiscount = Boolean(!hasDiscount && previousDiscountPrice && previousDiscountPrice < currentPrice)

  return {
    id: productRow.id,
    title: productRow.title,
    price: formatCurrency(currentPrice),
    priceRaw: currentPrice,
    originalPrice: originalPrice,
    originalPriceFormatted: originalPrice ? formatCurrency(originalPrice) : null,
    previousDiscountPrice: previousDiscountPrice,
    previousDiscountPriceFormatted: previousDiscountPrice ? formatCurrency(previousDiscountPrice) : null,
    canReapplyDiscount: canReapplyDiscount,
    discount: discountLabel(productRow),
    brand: productRow.brand,
    category: productRow.category,
    status: productStatus(productRow, storeMinStockLevel),
    imageUrl: imageUrlFromProduct(productRow),
    isNew: new Date(productRow.created_at).getMonth() === new Date().getMonth(),
    rawStatus: productRow.status,
    quantity: productRow.quantity ?? 0,
  }
}

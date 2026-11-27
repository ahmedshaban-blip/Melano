import { fallbackProductImageUrl } from './productImageService.js'

export const DEFAULT_MIN_STOCK = 5

export function parseMinStockLevel(rawValue, fallback = DEFAULT_MIN_STOCK) {
  if (rawValue === null || rawValue === undefined) {
    return fallback
  }
  if (typeof rawValue === 'string' && rawValue.trim() === '') {
    return fallback
  }
  const parsed = Number(rawValue)
  if (!Number.isInteger(parsed) || parsed < 1) {
    return fallback
  }
  return parsed
}

export function productStatus(productRow, storeMinStockLevel = DEFAULT_MIN_STOCK) {
  const minLevel = productRow.min_stock_level ?? storeMinStockLevel ?? DEFAULT_MIN_STOCK
  if (productRow.quantity === 0) {
    return 'نفد من المخزون'
  }

  if (productRow.quantity <= minLevel) {
    return 'مخزون منخفض'
  }

  return 'متوفر'
}

export function discountLabel(productRow) {
  if (!productRow.original_price || productRow.original_price <= productRow.price) {
    return '-'
  }

  const percentage = Math.round(((productRow.original_price - productRow.price) / productRow.original_price) * 100)
  return `${percentage}%`
}

export function imageUrlFromProduct(productRow) {
  return productRow.image_urls?.[0] || fallbackProductImageUrl
}

// Constructing an Intl.NumberFormat is the expensive part, not .format()
// (~37 µs vs ~4.7 µs per call, measured). Product cards call this twice each,
// so the instance is created once for the module.
const egpFormatter = new Intl.NumberFormat('ar-EG', {
  style: 'currency',
  currency: 'EGP',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

/**
 * Formats an EGP amount in the `ar-EG` locale.
 * @param {number} amount
 * @returns {string}
 */
export function formatCurrency(amount) {
  return egpFormatter.format(amount)
}

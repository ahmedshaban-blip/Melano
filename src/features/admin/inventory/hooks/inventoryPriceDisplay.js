import { INVENTORY_LOAD_ERROR_MESSAGE } from './inventoryDataConstants.js'

export function getOriginalPriceDisplay(originalPrice, originalPriceFormatted) {
  return originalPriceFormatted || (originalPrice ? `${originalPrice} ج.م` : '')
}

export function getPreviousDiscountPriceDisplay(previousDiscountPrice, previousDiscountPriceFormatted) {
  return previousDiscountPriceFormatted || (previousDiscountPrice ? `${previousDiscountPrice} ج.م` : '')
}

export function getInventoryLoadErrorMessage(loadError) {
  return loadError?.message || INVENTORY_LOAD_ERROR_MESSAGE
}

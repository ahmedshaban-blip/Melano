import { EMPTY_PRODUCT_ID_SET } from './productDetailsConstants.js'

export function resolveProductDetailsCommerce(commerce) {
  const {
    addingProductId = null,
    cartProductIdSet = EMPTY_PRODUCT_ID_SET,
    handleAddToCartClick,
    handleQuickBuyClick,
    handleWishlistClick,
    isLoadingSession = false,
    isWishlistPending = false,
    wishlistProductIdSet = EMPTY_PRODUCT_ID_SET,
    statusMessage: commerceStatusMessage = '',
    clearStatusMessage,
  } = commerce

  return {
    addingProductId,
    cartProductIdSet,
    handleAddToCartClick,
    handleQuickBuyClick,
    handleWishlistClick,
    isLoadingSession,
    isWishlistPending,
    wishlistProductIdSet,
    commerceStatusMessage,
    clearStatusMessage,
  }
}

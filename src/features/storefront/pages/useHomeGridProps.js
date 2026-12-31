import { useMemo } from 'react'

export function useHomeGridProps({
  wishlistProductIdSet,
  isLoadingSession,
  cartProductIdSet,
  addingProductId,
  handleQuickBuyClick,
  handleWishlistClick,
  handleAddToCartClick,
}) {
  return useMemo(() => ({
    wishlistProductIdSet,
    isLoadingSession,
    cartProductIdSet,
    addingProductId,
    onQuickBuyClick: handleQuickBuyClick,
    onWishlistClick: handleWishlistClick,
    onAddToCartClick: handleAddToCartClick,
  }), [
    wishlistProductIdSet,
    isLoadingSession,
    cartProductIdSet,
    addingProductId,
    handleQuickBuyClick,
    handleWishlistClick,
    handleAddToCartClick,
  ])
}

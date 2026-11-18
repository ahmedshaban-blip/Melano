export function createProductActions({
  product,
  quantity,
  isWishlistPending,
  setStatusMessage,
  clearStatusMessage,
  handleAddToCartClick,
  handleWishlistClick,
  handleQuickBuyClick,
}) {
  const handleMainAddToCart = () => {
    if (!product) return
    setStatusMessage('')
    clearStatusMessage?.()
    handleAddToCartClick?.(product, quantity, { toggleExisting: false })
  }

  const handleMainWishlistToggle = () => {
    if (!product || isWishlistPending) return
    setStatusMessage('')
    clearStatusMessage?.()
    handleWishlistClick?.(product, { optimistic: true })
  }

  const handleRelatedAddToCart = (targetProduct) => {
    setStatusMessage('')
    clearStatusMessage?.()
    handleAddToCartClick?.(targetProduct, 1, { toggleExisting: false })
  }

  const handleRelatedWishlistToggle = (targetProduct) => {
    if (isWishlistPending) return
    setStatusMessage('')
    clearStatusMessage?.()
    handleWishlistClick?.(targetProduct, { optimistic: true })
  }

  const handleRelatedQuickBuy = (targetProduct) => {
    handleQuickBuyClick?.(targetProduct)
  }

  return {
    handleMainAddToCart,
    handleMainWishlistToggle,
    handleRelatedAddToCart,
    handleRelatedWishlistToggle,
    handleRelatedQuickBuy,
  }
}

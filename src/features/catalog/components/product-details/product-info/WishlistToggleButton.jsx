export function WishlistToggleButton({
  product,
  isMainProductWishlisted,
  isLoadingSession,
  isWishlistPending,
  onWishlistToggle,
}) {
  return (
    <button
      className={`wishlist-btn${isMainProductWishlisted ? ' wishlist-btn--active' : ''}`}
      onClick={onWishlistToggle}
      disabled={isLoadingSession || isWishlistPending}
      aria-label={isMainProductWishlisted ? `حذف ${product.title} من المفضلة` : `إضافة ${product.title} إلى المفضلة`}
      aria-pressed={isMainProductWishlisted}
    >
      <span className="material-symbols-outlined" style={{ fontVariationSettings: isMainProductWishlisted ? "'FILL' 1" : "'FILL' 0" }}>
        favorite
      </span>
      {isMainProductWishlisted ? 'موجود في قائمة المفضلة' : 'أضف إلى قائمة المفضلة'}
    </button>
  )
}

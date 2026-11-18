import { RemoveIcon } from './ProductCardIcons.jsx'

export function ProductCardListMediaActions({
  product,
  isWishlisted,
  isWishlistDisabled,
  wishlistLabel,
  onWishlistClick,
  onRemoveFromWishlistClick,
}) {
  return (
    <>
      {onRemoveFromWishlistClick ? (
        <button
          className="product-card__remove-wishlist"
          type="button"
          aria-label={`حذف ${product.title} من المفضلة`}
          title="حذف من المفضلة"
          onClick={() => onRemoveFromWishlistClick(product)}
        >
          <RemoveIcon strokeWidth="1.8" />
        </button>
      ) : (
        <button
          className={`product-card__wishlist${isWishlisted ? ' product-card__wishlist--active' : ''}`}
          type="button"
          aria-label={wishlistLabel}
          aria-pressed={isWishlisted}
          disabled={isWishlistDisabled}
          onClick={() => onWishlistClick?.(product)}
        >
          {isWishlisted ? '♥' : '♡'}
        </button>
      )}
    </>
  )
}

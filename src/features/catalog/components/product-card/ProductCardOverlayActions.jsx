import { CartIcon, CheckIcon, HeartIcon, RemoveIcon } from './ProductCardIcons.jsx'

export function ProductCardOverlayActions({
  product,
  isWishlisted,
  isWishlistDisabled,
  isAddingToCart,
  isInCart,
  isDisabled,
  wishlistLabel,
  cartLabel,
  onWishlistClick,
  onRemoveFromWishlistClick,
  onAddToCartClick,
}) {
  return (
    <div className="product-card__actions-overlay">
      {/* Wishlist Button */}
      {onRemoveFromWishlistClick ? (
        <button
          className="product-card__action-btn product-card__action-btn--remove"
          type="button"
          aria-label={`حذف ${product.title} من المفضلة`}
          title="حذف من المفضلة"
          onClick={() => onRemoveFromWishlistClick(product)}
        >
          <RemoveIcon strokeWidth="2" />
        </button>
      ) : (
        <button
          className={`product-card__action-btn product-card__action-btn--wishlist${isWishlisted ? ' product-card__action-btn--wishlist-active' : ''}`}
          type="button"
          aria-label={wishlistLabel}
          aria-pressed={isWishlisted}
          disabled={isWishlistDisabled}
          onClick={() => onWishlistClick?.(product)}
        >
          <HeartIcon filled={isWishlisted} />
        </button>
      )}

      {/* Quick Add to Cart Button */}
      <button
        className={`product-card__action-btn product-card__action-btn--cart${isInCart ? ' product-card__action-btn--in-cart' : ''}${isAddingToCart ? ' product-card__action-btn--loading' : ''}`}
        type="button"
        aria-label={cartLabel}
        aria-disabled={isDisabled}
        disabled={isDisabled}
        onClick={() => {
          if (!isDisabled) {
            onAddToCartClick?.(product)
          }
        }}
      >
        {isAddingToCart ? (
          <span className="product-card__spinner" aria-hidden="true" />
        ) : isInCart ? (
          <CheckIcon strokeWidth="2.5" />
        ) : (
          <CartIcon />
        )}
      </button>
    </div>
  )
}

import { ProductCardImage } from './ProductCardImage.jsx'
import { ProductCardOverlayActions } from './ProductCardOverlayActions.jsx'
import { ProductCardListMediaActions } from './ProductCardListMediaActions.jsx'

export function ProductCardMedia({
  product,
  layout,
  priority,
  eager,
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
  onQuickBuyClick,
}) {
  return (
    <div className="product-card__media">
      <ProductCardImage product={product} priority={priority} eager={eager} />

      {layout === 'grid' && (
        <>
          <ProductCardOverlayActions
            product={product}
            isWishlisted={isWishlisted}
            isWishlistDisabled={isWishlistDisabled}
            isAddingToCart={isAddingToCart}
            isInCart={isInCart}
            isDisabled={isDisabled}
            wishlistLabel={wishlistLabel}
            cartLabel={cartLabel}
            onWishlistClick={onWishlistClick}
            onRemoveFromWishlistClick={onRemoveFromWishlistClick}
            onAddToCartClick={onAddToCartClick}
          />

          {/* Quick Buy Bar */}
          <button
            className="product-card__quick-buy-bar"
            type="button"
            onClick={() => onQuickBuyClick?.(product)}
          >
            شراء سريع
          </button>
        </>
      )}

      {layout === 'list' && (
        <ProductCardListMediaActions
          product={product}
          isWishlisted={isWishlisted}
          isWishlistDisabled={isWishlistDisabled}
          wishlistLabel={wishlistLabel}
          onWishlistClick={onWishlistClick}
          onRemoveFromWishlistClick={onRemoveFromWishlistClick}
        />
      )}

      {product.discountPercent ? (
        <span className="product-card__badge product-card__badge--discount">
          خصم {product.discountPercent}٪
        </span>
      ) : product.badge ? (
        <span className="product-card__badge">{product.badge}</span>
      ) : null}
    </div>
  )
}

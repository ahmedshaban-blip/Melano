import { ProductCardMedia } from './ProductCardMedia.jsx'
import { ProductCardBody } from './ProductCardBody.jsx'
import { ProductCardListActions } from './ProductCardListActions.jsx'

export function ProductCardView({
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
  onCardClick,
}) {
  return (
    <article className={`product-card${layout === 'list' ? ' product-card--list' : ''}`} onClick={onCardClick}>
      <ProductCardMedia
        product={product}
        layout={layout}
        priority={priority}
        eager={eager}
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
        onQuickBuyClick={onQuickBuyClick}
      />

      <ProductCardBody product={product} layout={layout} onQuickBuyClick={onQuickBuyClick} />

      {layout === 'list' && (
        <ProductCardListActions
          product={product}
          isInCart={isInCart}
          isAddingToCart={isAddingToCart}
          isDisabled={isDisabled}
          cartLabel={cartLabel}
          onAddToCartClick={onAddToCartClick}
          onQuickBuyClick={onQuickBuyClick}
        />
      )}
    </article>
  )
}

import { Link, useNavigate } from 'react-router-dom'
import { formatCurrency } from '../../services/productService.js'

function ProductImage({ product }) {
  return (
    <Link to={`/product/${product.id}`} style={{ display: 'block', width: '100%', height: '100%' }}>
      <img
        className="product-card__image"
        src={product.imageUrl}
        alt={product.imageAlt}
        loading="lazy"
      />
    </Link>
  )
}

export function ProductCard({
  product,
  isWishlisted = false,
  isWishlistDisabled = false,
  isInCart = false,
  isAddingToCart = false,
  onQuickBuyClick,
  onWishlistClick,
  onAddToCartClick,
  onRemoveFromWishlistClick,
  layout = 'grid',
}) {
  const navigate = useNavigate()
  const wishlistLabel = isWishlisted ? 'موجود في المفضلة' : 'أضيفي للمفضلة'
  const cartLabel = isInCart ? 'في الحقيبة' : 'أضيفي إلى عربة التسوق'
  const isDisabled = isAddingToCart || isInCart

  const handleCardClick = (e) => {
    // If the click is on an interactive element (button, link, or their children), do not navigate
    if (e.target.closest('button') || e.target.closest('a')) {
      return
    }
    navigate(`/product/${product.id}`)
  }

  return (
    <article className={`product-card${layout === 'list' ? ' product-card--list' : ''}`} onClick={handleCardClick}>
      <div className="product-card__media">
        <ProductImage product={product} />
        {onRemoveFromWishlistClick ? (
          <button
            className="product-card__remove-wishlist"
            type="button"
            aria-label={`حذف ${product.title} من المفضلة`}
            title="حذف من المفضلة"
            onClick={() => onRemoveFromWishlistClick(product)}
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6l-1 14H6L5 6" />
              <path d="M10 11v6M14 11v6" />
              <path d="M9 6V4h6v2" />
            </svg>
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
        {product.badge ? <span className="product-card__badge">{product.badge}</span> : null}
        {layout === 'grid' && (
          <div className="product-card__actions">
            <button className="product-card__quick-buy" type="button" onClick={() => onQuickBuyClick?.(product)}>
              شراء سريع
            </button>
            <button
              className={`product-card__add-to-cart${isInCart ? ' product-card__add-to-cart--in' : ''}${isAddingToCart ? ' product-card__add-to-cart--loading' : ''}`}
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
              ) : null}
              <span>{isInCart ? 'في عربة التسوق' : isAddingToCart ? 'جاري الإضافة...' : 'أضف إلى عربة التسوق'}</span>
            </button>
          </div>
        )}
      </div>
      <div className="product-card__body">
        <span className="eyebrow-label">{product.brand}</span>
        <h3>
          <Link to={`/product/${product.id}`} style={{ color: 'inherit', textDecoration: 'none' }}>
            {product.title}
          </Link>
        </h3>
        <div className="product-card__price-row">
          <p>{formatCurrency(product.price)}</p>
          {product.originalPrice ? <span>{formatCurrency(product.originalPrice)}</span> : null}
        </div>
      </div>
      {layout === 'list' && (
        <div className="product-card__list-actions">
          <button
            className={`button product-card__list-add-to-cart${isInCart ? ' product-card__list-add-to-cart--in' : ''}`}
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
              <span className="product-card__spinner" aria-hidden="true" style={{ width: '1rem', height: '1rem', borderTopColor: 'var(--color-on-primary)' }} />
            ) : null}
            <span>{isInCart ? 'في عربة التسوق' : isAddingToCart ? 'جاري الإضافة...' : 'أضف إلى السلة'}</span>
          </button>
          <button
            className="button product-card__list-quick-buy"
            type="button"
            onClick={() => onQuickBuyClick?.(product)}
          >
            شراء سريع
          </button>
        </div>
      )}
    </article>
  )
}

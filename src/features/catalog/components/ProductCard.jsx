import { memo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { OptimizedImage } from '../../../shared/ui/OptimizedImage.jsx'
import { formatCurrency } from '../services/productService.js'

function ProductImage({ product, priority = false, eager = false }) {
  return (
    <Link to={`/product/${product.id}`} style={{ display: 'block', width: '100%', height: '100%' }}>
      <OptimizedImage
        className="product-card__image"
        src={product.imageUrl}
        alt={product.imageAlt}
        width="600"
        height="750"
        widths={[300, 400, 600, 800]}
        sizes="(max-width: 1100px) 50vw, 25vw"
        loading={priority || eager ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : eager ? 'low' : undefined}
      />
    </Link>
  )
}

export const ProductCard = memo(function ProductCard({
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
  priority = false,
  eager = false,
}) {
  const navigate = useNavigate()
  const wishlistLabel = isWishlisted
    ? (product?.title ? `حذف ${product.title} من المفضلة` : 'حذف من المفضلة')
    : 'أضيفي للمفضلة'
  const cartLabel = isInCart ? 'في الحقيبة' : 'أضيفي إلى عربة التسوق'
  const isDisabled = isAddingToCart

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
        <ProductImage product={product} priority={priority} eager={eager} />
        
        {layout === 'grid' && (
          <>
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
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <polyline points="3 6 5 6 21 6" />
                    <path d="M19 6l-1 14H6L5 6" />
                    <path d="M10 11v6M14 11v6" />
                    <path d="M9 6V4h6v2" />
                  </svg>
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
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill={isWishlisted ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                  </svg>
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
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                    <line x1="3" y1="6" x2="21" y2="6" />
                    <path d="M16 10a4 4 0 0 1-8 0" />
                  </svg>
                )}
              </button>
            </div>
            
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
          <>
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
          </>
        )}

        {product.discountPercent ? (
          <span className="product-card__badge product-card__badge--discount">
            خصم {product.discountPercent}٪
          </span>
        ) : product.badge ? (
          <span className="product-card__badge">{product.badge}</span>
        ) : null}
      </div>
      <div className="product-card__body">
        <span className="eyebrow-label">{product.brand}</span>
        <h3>
          <Link to={`/product/${product.id}`} style={{ color: 'inherit', textDecoration: 'none' }}>
            {product.title}
          </Link>
        </h3>
        {layout === 'list' && product.description && (
          <p className="product-card__description">{product.description}</p>
        )}
        <div className="product-card__price-row">
          <p>{formatCurrency(product.price)}</p>
          {product.originalPrice ? <span>{formatCurrency(product.originalPrice)}</span> : null}
        </div>
        {layout === 'grid' && (
          <button
            className="product-card__mobile-quick-buy"
            type="button"
            onClick={() => onQuickBuyClick?.(product)}
          >
            شراء سريع
          </button>
        )}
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
})

import { formatCurrency } from '../../services/productService.js'

function ProductImage({ product }) {
  return (
    <img
      className="product-card__image"
      src={product.imageUrl}
      alt={product.imageAlt}
      loading="lazy"
    />
  )
}

export function ProductCard({
  product,
  isWishlisted = false,
  isWishlistDisabled = false,
  onQuickBuyClick,
  onWishlistClick,
}) {
  const wishlistLabel = isWishlisted ? 'موجود في المفضلة' : 'أضيفي للمفضلة'

  return (
    <article className="product-card">
      <div className="product-card__media">
        <ProductImage product={product} />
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
        {product.badge ? <span className="product-card__badge">{product.badge}</span> : null}
        <button className="product-card__quick-buy" type="button" onClick={() => onQuickBuyClick?.(product)}>
          شراء سريع
        </button>
      </div>
      <div className="product-card__body">
        <span className="eyebrow-label">{product.brand}</span>
        <h3>{product.title}</h3>
        <div className="product-card__price-row">
          <p>{formatCurrency(product.price)}</p>
          {product.originalPrice ? <span>{formatCurrency(product.originalPrice)}</span> : null}
        </div>
      </div>
    </article>
  )
}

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

export function ProductCard({ product }) {
  return (
    <article className="product-card">
      <div className="product-card__media">
        <ProductImage product={product} />
        <button className="product-card__wishlist" type="button" aria-label="أضيفي للمفضلة">
          ♡
        </button>
        {product.badge ? <span className="product-card__badge">{product.badge}</span> : null}
        <button className="product-card__quick-buy" type="button">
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

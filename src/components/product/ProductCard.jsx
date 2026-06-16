import { formatCurrency } from '../../data/products.js'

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
    <article className="product-card surface-card">
      <ProductImage product={product} />
      <div className="product-card__body">
        <span className="eyebrow-label">{product.brand}</span>
        <h3>{product.title}</h3>
        <p>{formatCurrency(product.price)}</p>
      </div>
      <button className="product-card__wishlist" type="button" aria-label="أضيفي للمفضلة">
        ♡
      </button>
      <button className="product-card__quick-buy" type="button">
        شراء سريع
      </button>
    </article>
  )
}

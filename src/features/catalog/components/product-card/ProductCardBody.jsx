import { Link } from 'react-router-dom'
import { formatCurrency } from '../../services/productService.js'
import { productUrlPath } from '../../../../shared/utils/productSlug.js'

export function ProductCardBody({ product, layout, onQuickBuyClick }) {
  return (
    <div className="product-card__body">
      <span className="eyebrow-label">{product.brand}</span>
      <h3>
        <Link to={productUrlPath(product)} style={{ color: 'inherit', textDecoration: 'none' }}>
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
  )
}

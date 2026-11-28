import { Link } from 'react-router-dom'
import { OptimizedImage } from '../../../../shared/ui/OptimizedImage.jsx'
import { productUrlPath } from '../../../../shared/utils/productSlug.js'

export function ProductCardImage({ product, priority = false, eager = false }) {
  return (
    <Link to={productUrlPath(product)} style={{ display: 'block', width: '100%', height: '100%' }}>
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

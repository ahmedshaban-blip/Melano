import { OptimizedImage } from '../../../../../shared/ui/OptimizedImage.jsx'
import { productImageUrlFallback } from '../../../../catalog/index.js'

export function InventoryProductCell({ product }) {
  return (
    <td data-label="__identity">
      <div className="product-info-cell">
        <OptimizedImage
          className="product-table-img"
          src={product.imageUrl || productImageUrlFallback()}
          alt={product.title}
          width="48"
          height="60"
          widths={[48, 96]}
          sizes="48px"
          containerStyle={{ width: '48px', height: '60px', flexShrink: 0 }}
        />
        <div>
          <p className="product-name-txt">{product.title}</p>
        </div>
      </div>
    </td>
  )
}

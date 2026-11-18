import { productImageUrlFallback } from '../../../catalog/index.js'
import { OptimizedImage } from '../../../../shared/ui/OptimizedImage.jsx'

export function OrderDrawerItems({ order }) {
  return (
    <>
      <h5 className="font-label-md text-on-surface" style={{ borderBottom: '1px solid rgba(210, 121, 175, 0.25)', paddingBottom: '8px', marginBottom: '16px', fontSize: '14px', fontWeight: 'bold' }}>
        المنتجات المشتراة
      </h5>
      <div className="drawer-items-list">
        {order.items.map((orderItem) => (
          <div className="drawer-item-card" key={`${order.rowId}-${orderItem.name}`}>
            <div className="item-img-frame">
              <OptimizedImage src={orderItem.imageUrl || productImageUrlFallback()} alt={orderItem.name} width="80" height="96" widths={[80, 160]} sizes="80px" />
            </div>
            <div className="item-details">
              <div>
                <p className="item-name">{orderItem.name}</p>
                <p className="item-meta">{orderItem.meta}</p>
              </div>
              <p className="item-price">{orderItem.price}</p>
            </div>
          </div>
        ))}
      </div>
    </>
  )
}

import { formatCurrency, productImageUrlFallback } from '../../../catalog/index.js'
import { OptimizedImage } from '../../../../shared/ui/OptimizedImage.jsx'

export function OrderItemsList({ items }) {
  return (
    <>
      <h3 className="order-details-subtitle">محتويات الشحنة</h3>
      <div className="order-details-items" style={{ marginBottom: '1.5rem' }}>
        {items && items.length > 0 ? (
          items.map((item, idx) => (
            <article key={item.id || idx} className="order-details-item">
              <OptimizedImage src={item.imageUrl || productImageUrlFallback()} alt={item.name} width="56" height="68" widths={[56, 112]} sizes="56px" containerStyle={{ width: '56px', height: '68px', flexShrink: 0 }} />
              <div className="order-details-item__info">
                <h4>{item.name}</h4>
                <p>
                  الكمية: {item.quantity} × {formatCurrency(item.unitPrice)}
                </p>
              </div>
              <div className="order-details-item__total">
                {formatCurrency(item.lineTotal)}
              </div>
            </article>
          ))
        ) : (
          <p style={{ color: 'var(--color-on-surface-variant)', fontSize: 'var(--font-size-body-md)' }}>
            لا توجد تفاصيل منتجات لهذا الطلب.
          </p>
        )}
      </div>
    </>
  )
}

import { formatCurrency, productImageUrlFallback, handleProductImageError } from '../../../catalog/index.js'

export function OrderItemsList({ items }) {
  return (
    <>
      <h3 className="order-details-subtitle">محتويات الشحنة</h3>
      <div className="order-details-items" style={{ marginBottom: '1.5rem' }}>
        {items && items.length > 0 ? (
          items.map((item, idx) => (
            <article key={item.id || idx} className="order-details-item">
              <img src={item.imageUrl || productImageUrlFallback()} onError={handleProductImageError} alt={item.name} />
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
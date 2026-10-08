export function OrderTrackerHeader({ order, orderNumber, onClose }) {
  return (
    <header className="order-details-modal__header">
      <div>
        <h2 id="order-tracker-modal-title">تتبع الطلب #{orderNumber}</h2>
        <span style={{ fontSize: 'var(--font-size-body-sm)', color: 'var(--color-on-surface-variant)' }}>
          {new Date(order.placed_at || order.created_at).toLocaleDateString('ar-EG', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          })}
        </span>
      </div>
      <button className="order-details-modal__close" type="button" aria-label="إغلاق" onClick={onClose}>
        ×
      </button>
    </header>
  )
}
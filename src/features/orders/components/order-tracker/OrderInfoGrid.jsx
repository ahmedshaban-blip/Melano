import { ORDER_STATUS_LABELS } from '../../constants/orderStatus.js'

export function OrderInfoGrid({ order, isCancelled, isCompleted }) {
  return (
    <div className="order-details-info-grid" style={{ marginBottom: '1.5rem' }}>
      <div className="order-info-block">
        <span>حالة الطلب</span>
        <p>
          <span
            className={`order-status-badge ${
              isCompleted
                ? 'order-status-badge--success'
                : isCancelled
                ? 'order-status-badge--danger'
                : 'order-status-badge--pending'
            }`}
          >
            {ORDER_STATUS_LABELS[order.status] || order.status}
          </span>
        </p>
      </div>
      <div className="order-info-block order-info-block--wide">
        <span>عنوان الشحن</span>
        <p style={{ whiteSpace: 'pre-line' }}>{(order.address ?? order.shipping_address) || 'غير محدد'}</p>
      </div>
    </div>
  )
}
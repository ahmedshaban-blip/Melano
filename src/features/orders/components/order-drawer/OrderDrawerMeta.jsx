import { orderStatusLabels } from '../../services/orderService.js'
import { statusBadgeClass } from './orderDrawerHelpers.js'

export function OrderDrawerMeta({ order }) {
  return (
    <div className="drawer-detail-section">
      <div className="drawer-detail-row">
        <span className="detail-label">رقم الطلب</span>
        <span className="detail-val highlight-val">#{order.id}</span>
      </div>
      <div className="drawer-detail-row">
        <span className="detail-label">تاريخ الطلب</span>
        <span className="detail-val" dir="ltr">{order.date}</span>
      </div>
      <div className="drawer-detail-row">
        <span className="detail-label">الحالة</span>
        <span className={`status-badge-pill ${statusBadgeClass(order.status)}`} style={{ fontSize: '10px' }}>
          {orderStatusLabels[order.status]}
        </span>
      </div>
    </div>
  )
}

import { formatCurrency } from '../../catalog/index.js'
import { ORDER_STATUS_LABELS, isCancelledStatus, isCompletedStatus } from '../../orders/index.js'

export function AccountOrdersSection({ activeSection, onSectionChange, onSelectOrder, orders }) {
  return (
    <section className="account-orders-section">
      <div className="orders-header">
        <h2>الطلبات الأخيرة</h2>
        {activeSection === 'all' && (
          <button onClick={() => onSectionChange('orders')} className="orders-view-all">
            عرض كافة الطلبات
          </button>
        )}
      </div>
      <div className="orders-table-wrapper">
        <table className="orders-table">
          <thead>
            <tr>
              <th>رقم الطلب</th>
              <th>التاريخ</th>
              <th>الحالة</th>
              <th className="text-left">الإجمالي</th>
              <th className="text-center">الإجراء</th>
            </tr>
          </thead>
          <tbody>
            {orders.length === 0 ? (
              <tr>
                <td colSpan="5" style={{ textAlign: 'center', padding: 'var(--space-4)', color: 'var(--color-on-surface-variant)' }}>
                  لا توجد طلبات سابقة حالياً.
                </td>
              </tr>
            ) : (
              orders.map((order) => (
                <tr key={order.id}>
                  <td className="order-id" data-label="__identity">
                    <span dir="ltr" style={{ unicodeBidi: 'isolate' }}>#{order.order_number || order.id.slice(0, 8)}</span>
                  </td>
                  <td className="order-date" data-label="التاريخ">{new Date(order.placed_at || order.created_at).toLocaleDateString('ar-EG')}</td>
                  <td data-label="الحالة">
                    <span
                      className={`order-status-badge ${isCompletedStatus(order.status)
                        ? 'order-status-badge--success'
                        : isCancelledStatus(order.status)
                          ? 'order-status-badge--danger'
                          : 'order-status-badge--pending'
                        }`}
                    >
                      {ORDER_STATUS_LABELS[order.status] || order.status}
                    </span>
                  </td>
                  <td className="order-total text-left" data-label="الإجمالي">{formatCurrency(Number(order.total_amount))}</td>
                  <td className="text-center" data-label="__actions">
                    <button className="order-action-btn" onClick={() => onSelectOrder(order)}>التفاصيل</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  )
}

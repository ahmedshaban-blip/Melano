import { orderStatusLabels } from '../../services/orderService.js'

export function OrdersTableBody({ isLoading, filteredOrders, statusChanged, onRowClicked }) {
  return (
    <tbody>
      {isLoading ? (
        <tr>
          <td colSpan="6" style={{ textAlign: 'center', padding: '32px', color: 'rgba(77, 70, 53, 0.5)' }}>
            جاري تحميل الطلبات من Supabase...
          </td>
        </tr>
      ) : filteredOrders.length > 0 ? (
        filteredOrders.map((order) => (
          <tr key={order.rowId}>
            <td data-label="رقم الطلب" style={{ fontWeight: 'bold', color: 'var(--color-primary)' }}>#{order.id}</td>
            <td data-label="__identity">
              <div className="product-info-cell">
                <div className={`profile-avatar ${order.avatarClass}`} style={{ width: '32px', height: '32px', fontSize: '11px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '4px', fontWeight: 'bold' }}>
                  {order.avatar}
                </div>
                <span className="product-name-txt" style={{ fontSize: '14px' }}>{order.client}</span>
              </div>
            </td>
            <td data-label="التاريخ">{order.date}</td>
            <td data-label="الإجمالي" style={{ fontWeight: '600', color: 'var(--color-on-surface)' }}>{order.total}</td>
            <td data-label="الحالة">
              <select
                className={`status-dropdown-badge status-${order.status}`}
                value={order.status}
                onChange={(event) => statusChanged(order.rowId, event.target.value)}
              >
                {Object.entries(orderStatusLabels).map(([status, label]) => (
                  <option key={status} value={status}>{label}</option>
                ))}
              </select>
            </td>
            <td data-label="__actions">
              <div className="action-icons-wrapper">
                <button className="edit-btn" onClick={() => onRowClicked(order)} style={{ fontSize: '13px', fontWeight: '600', textDecoration: 'underline' }}>
                  عرض التفاصيل
                </button>
              </div>
            </td>
          </tr>
        ))
      ) : (
        <tr>
          <td colSpan="6" style={{ textAlign: 'center', padding: '32px', color: 'rgba(77, 70, 53, 0.5)' }}>
            لم يتم العثور على أي طلبات مطابقة لعملية البحث.
          </td>
        </tr>
      )}
    </tbody>
  )
}

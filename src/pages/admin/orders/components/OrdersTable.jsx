import { orderStatusLabels } from '../../../../services/orderService.js'

export function OrdersTable({
  isLoading,
  filteredOrders,
  totalOrders,
  statusChanged,
  onRowClicked,
}) {
  return (
    <section className="table-controls-wrapper">
      <div className="controls-bar" style={{ backgroundColor: 'var(--color-surface-container-lowest)' }}>
        <h3 className="font-headline-sm" style={{ fontSize: '20px', margin: 0, fontWeight: '600' }}>سجل الطلبات</h3>
      </div>
      <div className="table-responsive">
        <table className="admin-data-table">
          <thead>
            <tr>
              <th>رقم الطلب</th>
              <th>العميل</th>
              <th>التاريخ</th>
              <th>الإجمالي</th>
              <th>الحالة</th>
              <th style={{ textAlign: 'left' }}>الإجراءات</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', padding: '32px', color: 'rgba(77, 70, 53, 0.5)' }}>
                  جاري تحميل الطلبات من قاعدة البيانات...
                </td>
              </tr>
            ) : filteredOrders.length > 0 ? (
              filteredOrders.map((order) => (
                <tr key={order.rowId}>
                  <td style={{ fontWeight: 'bold', color: 'var(--color-primary)' }}>#{order.id}</td>
                  <td>
                    <div className="product-info-cell">
                      <div className={`profile-avatar ${order.avatarClass}`} style={{ width: '32px', height: '32px', fontSize: '11px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '4px', fontWeight: 'bold' }}>
                        {order.avatar}
                      </div>
                      <span className="product-name-txt" style={{ fontSize: '14px' }}>{order.client}</span>
                    </div>
                  </td>
                  <td>{order.date}</td>
                  <td style={{ fontWeight: '600', color: 'var(--color-on-surface)' }}>{order.total}</td>
                  <td>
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
                  <td>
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
        </table>
      </div>

      <div className="pagination-bar">
        <p className="pagination-info">عرض 1 إلى {filteredOrders.length} من {totalOrders} طلباً</p>
        <div className="pagination-controls">
          <button className="page-btn" disabled>السابق</button>
          <button className="page-btn active-page">1</button>
          <button className="page-btn" disabled>التالي</button>
        </div>
      </div>
    </section>
  )
}

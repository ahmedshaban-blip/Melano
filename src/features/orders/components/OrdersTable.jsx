import { orderStatusLabels } from '../services/orderService.js'

export function OrdersTable({
  isLoading,
  filteredOrders,
  totalOrders,
  statusFilter = 'all',
  setStatusFilter,
  statusChanged,
  onRowClicked,
  page = 0,
  pageSize = 20,
  hasMore = false,
  onPageChange,
}) {
  const from = totalOrders === 0 ? 0 : page * pageSize + 1
  const to = page * pageSize + filteredOrders.length
  return (
    <section className="table-controls-wrapper">
      <div className="controls-bar" style={{ backgroundColor: 'var(--color-surface-container-lowest)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3 className="font-headline-sm" style={{ fontSize: '20px', margin: 0, fontWeight: '600' }}>سجل الطلبات</h3>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <label htmlFor="table-status-filter" style={{ fontSize: '13px', fontWeight: 'bold', color: 'var(--color-on-surface-variant)' }}>
            الحالة:
          </label>
          <select
            id="table-status-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter && setStatusFilter(e.target.value)}
            style={{
              padding: '6px 12px',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--color-outline-variant)',
              backgroundColor: 'var(--color-surface)',
              color: 'var(--color-on-surface)',
              fontWeight: '600',
              fontSize: '13px',
              cursor: 'pointer',
            }}
          >
            <option value="all">الكل ({totalOrders})</option>
            {Object.entries(orderStatusLabels).map(([statusKey, label]) => (
              <option key={statusKey} value={statusKey}>{label}</option>
            ))}
          </select>
        </div>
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
        </table>
      </div>

      <div className="pagination-bar">
        <p className="pagination-info">عرض {from} إلى {to} من {totalOrders} طلباً</p>
        <div className="pagination-controls">
          <button className="page-btn" disabled={page === 0} onClick={() => onPageChange && onPageChange(page - 1)}>السابق</button>
          <button className="page-btn active-page">{page + 1}</button>
          <button className="page-btn" disabled={!hasMore} onClick={() => onPageChange && onPageChange(page + 1)}>التالي</button>
        </div>
      </div>
    </section>
  )
}

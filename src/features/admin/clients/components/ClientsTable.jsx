export function ClientsTable({
  loading,
  filteredClients,
  totalClients,
  formatSpent,
  onOpenDetails,
  onDeleteClient,
  page = 0,
  pageSize = 20,
  hasMore = false,
  onPageChange,
}) {
  const from = totalClients === 0 ? 0 : page * pageSize + 1
  const to = page * pageSize + filteredClients.length
  return (
    <section className="table-controls-wrapper">
      <div className="controls-bar">
        <h3 className="font-headline-sm" style={{ margin: 0, fontSize: '20px', fontWeight: '600' }}>قائمة العملاء</h3>
      </div>
      <div className="table-responsive">
        <table className="admin-data-table">
          <thead>
            <tr>
              <th>العميل</th>
              <th>الهاتف</th>
              <th>عدد الطلبات</th>
              <th>إجمالي الإنفاق</th>
              <th>الحالة</th>
              <th style={{ textAlign: 'left' }}>الإجراءات</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', padding: '32px', color: 'var(--color-on-surface-variant)' }}>
                  <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '12px' }}>
                    <span className="material-symbols-outlined spin" style={{ color: 'var(--color-primary)' }}>sync</span>
                    <span>جاري تحميل العملاء من قاعدة البيانات...</span>
                  </div>
                </td>
              </tr>
            ) : filteredClients.length > 0 ? (
              filteredClients.map((client) => (
                <tr key={client.id}>
                  <td data-label="__identity">
                    <div className="product-info-cell">
                      <div className={`profile-avatar ${client.avatarClass}`} style={{
                        width: '36px', height: '36px', borderRadius: '50%',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontWeight: 'bold', fontSize: '14px', flexShrink: 0
                      }}>
                        {client.avatar}
                      </div>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <p className="product-name-txt" style={{ margin: 0, fontWeight: '600' }}>{client.name}</p>
                          {client.role === 'admin' && (
                            <span style={{
                              fontSize: '10px', backgroundColor: 'var(--color-primary-container)',
                              color: 'var(--color-on-primary-container)', padding: '1px 6px',
                              borderRadius: '4px', fontWeight: 'bold'
                            }}>
                              مسؤول
                            </span>
                          )}
                        </div>
                        <span className="text-on-surface-variant font-body-md" style={{ fontSize: '12px' }}>{client.email}</span>
                      </div>
                    </div>
                  </td>
                  <td data-label="الهاتف" dir="ltr" style={{ textAlign: 'right' }}>{client.phone}</td>
                  <td data-label="عدد الطلبات" style={{ fontWeight: '600' }}>{client.orders} طلبات</td>
                  <td data-label="إجمالي الإنفاق" style={{ fontWeight: '600', color: 'var(--color-primary)' }}>{formatSpent(client.spentRaw)}</td>
                  <td data-label="الحالة">
                    <span className={`status-badge-pill ${client.status === 'نشط' ? 'badge-available' : 'badge-out-of-stock'}`}>
                      {client.status}
                    </span>
                  </td>
                  <td data-label="__actions">
                    <div className="action-icons-wrapper">
                      <button className="edit-btn" title="عرض التفاصيل" onClick={() => onOpenDetails(client)}>
                        <span className="material-symbols-outlined">visibility</span>
                      </button>
                      <button className="delete-btn" title="حذف الحساب" onClick={() => onDeleteClient(client.id, client.name)}>
                        <span className="material-symbols-outlined">delete</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', padding: '32px', color: 'var(--color-on-surface-variant)' }}>
                  لم يتم العثور على أي عملاء مطبقين معايير البحث.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="pagination-bar">
        <p className="pagination-info">عرض {from} إلى {to} من {totalClients} عميل</p>
        <div className="pagination-controls">
          <button className="page-btn" disabled={page === 0} onClick={() => onPageChange && onPageChange(page - 1)}>السابق</button>
          <button className="page-btn active-page">{page + 1}</button>
          <button className="page-btn" disabled={!hasMore} onClick={() => onPageChange && onPageChange(page + 1)}>التالي</button>
        </div>
      </div>
    </section>
  )
}

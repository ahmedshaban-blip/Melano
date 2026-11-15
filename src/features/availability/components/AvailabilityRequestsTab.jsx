import { normalizeArabic } from '../../catalog/index.js'

function formatSearchDate(date) {
  return new Intl.DateTimeFormat('ar-EG', {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(date))
}

export function AvailabilityRequestsTab({
  requestStatus,
  setRequestStatus,
  requestError,
  requests,
  copiedRequestId,
  handleCopyPhone,
  tableProductSearches,
  setTableProductSearches,
  linkedProductIds,
  setLinkedProductIds,
  products,
  openUpdateModal,
}) {
  return (
    <section className="table-controls-wrapper search-insights-table">
      <div className="controls-bar">
        <div>
          <h3>طلبات الإبلاغ عند التوفر</h3>
          <p>تظهر الطلبات الجديدة أولاً. يمكنكِ التواصل عبر واتساب أو الاتصال الهاتفي ثم تحديث الحالة.</p>
        </div>
        <label className="search-insights-filter">
          <span>الحالة</span>
          <select value={requestStatus} onChange={(event) => setRequestStatus(event.target.value)}>
            <option value="new">جديد</option>
            <option value="contacted">تم التواصل</option>
            <option value="available">تم التوفير</option>
            <option value="closed">مغلق</option>
            <option value="all">الكل</option>
          </select>
        </label>
      </div>

      {requestError ? <p className="search-insights-state search-insights-state--error">{requestError}</p> : null}

      <div className="table-responsive">
        <table className="admin-data-table">
          <thead>
            <tr>
              <th>عبارة البحث</th>
              <th>رقم التواصل</th>
              <th>التاريخ</th>
              <th>الحالة</th>
              <th>المنتج المرتبط</th>
              <th>إجراءات</th>
            </tr>
          </thead>
          <tbody>
            {requests.map((request) => (
              <tr key={request.id}>
                <td data-label="__identity">
                  <strong className="search-insights-query">{request.search_query}</strong>
                  {request.internal_notes ? (
                    <div className="request-notes-bubble">
                      <span className="material-symbols-outlined" aria-hidden="true">notes</span>
                      <span>{request.internal_notes}</span>
                    </div>
                  ) : null}
                </td>
                <td data-label="رقم التواصل">
                  <div className="phone-cell" dir="ltr">
                    <span className="material-symbols-outlined" style={{ fontSize: '1rem', color: 'var(--color-outline)' }} aria-hidden="true">phone</span>
                    <span>{request.contact_phone}</span>
                    <button
                      type="button"
                      className={`phone-copy-btn ${copiedRequestId === request.id ? 'copied' : ''}`}
                      title="نسخ الرقم"
                      onClick={() => handleCopyPhone(request.id, request.contact_phone)}
                    >
                      <span className="material-symbols-outlined" aria-hidden="true">
                        {copiedRequestId === request.id ? 'done' : 'content_copy'}
                      </span>
                    </button>
                  </div>
                </td>
                <td data-label="التاريخ">{formatSearchDate(request.created_at)}</td>
                <td data-label="الحالة">
                  <span
                    className={`status-badge status-badge--${request.status} is-clickable`}
                    role="button"
                    tabIndex={0}
                    title="اضغطي لتعديل التفاصيل أو الحالة"
                    onClick={() => openUpdateModal(request, request.status)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        openUpdateModal(request, request.status)
                      }
                    }}
                  >
                    {request.status === 'new' && <span className="material-symbols-outlined" style={{ fontSize: '0.85rem' }} aria-hidden="true">fiber_new</span>}
                    {request.status === 'contacted' && <span className="material-symbols-outlined" style={{ fontSize: '0.85rem' }} aria-hidden="true">chat_bubble</span>}
                    {request.status === 'available' && <span className="material-symbols-outlined" style={{ fontSize: '0.85rem' }} aria-hidden="true">check_circle</span>}
                    {request.status === 'closed' && <span className="material-symbols-outlined" style={{ fontSize: '0.85rem' }} aria-hidden="true">cancel</span>}
                    {({ new: 'جديد', contacted: 'تم التواصل', available: 'تم التوفير', closed: 'مغلق' })[request.status]}
                  </span>
                  {request.status === 'closed' && request.close_reason && (
                    <small style={{ display: 'block', color: 'var(--color-outline)', fontSize: '0.65rem', marginTop: '2px', textAlign: 'right' }}>
                      ({request.close_reason === 'customer_cancelled' ? 'ملغي من العميل' : 'أخرى'})
                    </small>
                  )}
                </td>
                <td data-label="المنتج المرتبط">
                  {request.products?.title ? (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: 'var(--color-on-surface)', fontWeight: '500' }}>
                      <span className="material-symbols-outlined" style={{ fontSize: '0.95rem', color: 'var(--color-primary)' }} aria-hidden="true">link</span>
                      {request.products.title}
                    </span>
                  ) : (
                    request.status === 'available' ? 'غير محدد' : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', maxWidth: '200px' }}>
                        <input
                          type="text"
                          placeholder="بحث في المنتجات..."
                          value={tableProductSearches[request.id] || ''}
                          onChange={(e) => setTableProductSearches(current => ({ ...current, [request.id]: e.target.value }))}
                          style={{ padding: '4px 8px', fontSize: '0.75rem', border: '1px solid var(--color-outline-variant)', borderRadius: 'var(--radius-sm)' }}
                        />
                        <select
                          value={linkedProductIds[request.id] || ''}
                          onChange={(event) => setLinkedProductIds((current) => ({ ...current, [request.id]: event.target.value }))}
                          style={{ padding: '4px 8px', border: '1px solid var(--color-outline-variant)', borderRadius: 'var(--radius-md)' }}
                        >
                          <option value="">اختياري عند التوفر</option>
                          {products
                            .filter((product) => {
                              const term = tableProductSearches[request.id] || ''
                              return !term || normalizeArabic(product.title).includes(normalizeArabic(term))
                            })
                            .map((product) => (
                              <option key={product.id} value={product.id}>{product.title}</option>
                            ))
                          }
                        </select>
                      </div>
                    )
                  )}
                </td>
                <td data-label="__actions">
                  <div className="action-icons-wrapper">
                    <a
                      className="action-pill-btn action-pill-btn--whatsapp"
                      href={`https://wa.me/${request.contact_phone}`}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`تواصل عبر واتساب ${request.contact_phone}`}
                    >
                      <span className="material-symbols-outlined" aria-hidden="true">chat</span>
                      واتساب
                    </a>
                    <a
                      className="action-pill-btn action-pill-btn--phone"
                      href={`tel:+${request.contact_phone}`}
                      aria-label={`اتصال هاتفي ${request.contact_phone}`}
                    >
                      <span className="material-symbols-outlined" aria-hidden="true">call</span>
                      اتصال
                    </a>
                    {request.status === 'new' && (
                      <button
                        className="action-pill-btn action-pill-btn--contacted"
                        type="button"
                        onClick={() => openUpdateModal(request, 'contacted')}
                      >
                        <span className="material-symbols-outlined" aria-hidden="true">mark_chat_read</span>
                        تم التواصل
                      </button>
                    )}
                    {request.status === 'contacted' && (
                      <>
                        <button
                          className="action-pill-btn action-pill-btn--available"
                          type="button"
                          onClick={() => openUpdateModal(request, 'available')}
                        >
                          <span className="material-symbols-outlined" aria-hidden="true">check</span>
                          تم التوفير
                        </button>
                        <button
                          className="action-pill-btn action-pill-btn--close"
                          type="button"
                          onClick={() => openUpdateModal(request, 'closed')}
                        >
                          <span className="material-symbols-outlined" aria-hidden="true">close</span>
                          إغلاق
                        </button>
                      </>
                    )}
                    <button
                      className="action-pill-btn action-pill-btn--edit"
                      type="button"
                      title="تعديل الحالة أو الملاحظات"
                      onClick={() => openUpdateModal(request, request.status)}
                    >
                      <span className="material-symbols-outlined" aria-hidden="true">edit</span>
                      تعديل
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {requests.length === 0 ? <tr><td colSpan="6" className="search-insights-empty">لا توجد طلبات بهذه الحالة.</td></tr> : null}
          </tbody>
        </table>
      </div>
    </section>
  )
}

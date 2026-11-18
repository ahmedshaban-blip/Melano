export function AvailabilityRequestStatusCell({ request, openUpdateModal }) {
  return (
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
  )
}

export function AvailabilityRequestActions({ request, openUpdateModal }) {
  return (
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
  )
}

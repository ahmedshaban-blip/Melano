export function AvailabilityModalHeader({ modalData, onClose }) {
  return (
    <header className="availability-modal-header">
      <h3 id="modal-title">
        {modalData.nextStatus === 'new' && <span className="material-symbols-outlined" style={{ color: 'var(--color-primary)' }}>fiber_new</span>}
        {modalData.nextStatus === 'contacted' && <span className="material-symbols-outlined" style={{ color: 'var(--color-secondary)' }}>chat_bubble</span>}
        {modalData.nextStatus === 'available' && <span className="material-symbols-outlined" style={{ color: '#10b981' }}>check_circle</span>}
        {modalData.nextStatus === 'closed' && <span className="material-symbols-outlined" style={{ color: 'var(--color-error)' }}>cancel</span>}
        تحديث حالة الطلب
      </h3>
      <button className="availability-modal-close" type="button" aria-label="إغلاق" onClick={onClose}>
        ×
      </button>
    </header>
  )
}

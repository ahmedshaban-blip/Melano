import { AvailabilityModalHeader } from './AvailabilityModalHeader.jsx'
import { AvailabilityModalSummary } from './AvailabilityModalSummary.jsx'
import { AvailabilityModalProductField } from './AvailabilityModalProductField.jsx'
import { AvailabilityModalNotesField } from './AvailabilityModalNotesField.jsx'
import { AvailabilityModalFooter } from './AvailabilityModalFooter.jsx'

export function AvailabilityModal({
  modalData,
  setModalData,
  handleModalSubmit,
  modalProductSearch,
  setModalProductSearch,
  products,
}) {
  if (!modalData) return null

  return (
    <div className="availability-modal-overlay" role="presentation">
      <div className="availability-modal-backdrop" onClick={() => setModalData(null)} />
      <section className="availability-modal-panel" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <AvailabilityModalHeader modalData={modalData} onClose={() => setModalData(null)} />
        <form onSubmit={handleModalSubmit}>
          <div className="availability-modal-body">
            <AvailabilityModalSummary request={modalData.request} />

            <div className="availability-modal-field">
              <label htmlFor="modal-status-select">الحالة الجديدة</label>
              <select
                id="modal-status-select"
                value={modalData.nextStatus}
                onChange={(e) => setModalData({ ...modalData, nextStatus: e.target.value })}
              >
                <option value="new">جديد</option>
                <option value="contacted">تم التواصل</option>
                <option value="available">تم التوفير</option>
                <option value="closed">مغلق</option>
              </select>
            </div>

            {modalData.nextStatus === 'available' && (
              <AvailabilityModalProductField
                modalData={modalData}
                setModalData={setModalData}
                modalProductSearch={modalProductSearch}
                setModalProductSearch={setModalProductSearch}
                products={products}
              />
            )}

            {modalData.nextStatus === 'closed' && (
              <div className="availability-modal-field">
                <label htmlFor="modal-close-reason">سبب الإغلاق</label>
                <select
                  id="modal-close-reason"
                  value={modalData.closeReason}
                  onChange={(e) => setModalData({ ...modalData, closeReason: e.target.value })}
                  required
                >
                  <option value="customer_cancelled">إلغاء من قبل العميل</option>
                  <option value="other">أسباب أخرى</option>
                </select>
                <p className="availability-modal-helper-text">اختاري السبب لتصنيف إغلاق الطلب في السجلات.</p>
              </div>
            )}

            <AvailabilityModalNotesField modalData={modalData} setModalData={setModalData} />
          </div>
          <AvailabilityModalFooter onClose={() => setModalData(null)} />
        </form>
      </section>
    </div>
  )
}

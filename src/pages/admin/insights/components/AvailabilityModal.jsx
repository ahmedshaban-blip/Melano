import { normalizeArabic } from '../../../../services/productService.js'
import { AVAILABILITY_STATUS_MAP } from '../../../../services/productAvailabilityService.js'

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
        <header className="availability-modal-header">
          <h3 id="modal-title">
            {modalData.nextStatus === 'new' && <span className="material-symbols-outlined" style={{ color: 'var(--color-primary)' }}>fiber_new</span>}
            {modalData.nextStatus === 'contacted' && <span className="material-symbols-outlined" style={{ color: 'var(--color-secondary)' }}>chat_bubble</span>}
            {modalData.nextStatus === 'available' && <span className="material-symbols-outlined" style={{ color: '#10b981' }}>check_circle</span>}
            {modalData.nextStatus === 'closed' && <span className="material-symbols-outlined" style={{ color: 'var(--color-error)' }}>cancel</span>}
            تحديث حالة الطلب
          </h3>
          <button className="availability-modal-close" type="button" aria-label="إغلاق" onClick={() => setModalData(null)}>
            ×
          </button>
        </header>
        <form onSubmit={handleModalSubmit}>
          <div className="availability-modal-body">
            <div className="availability-modal-summary-card">
              <div className="availability-modal-summary-row">
                <span>عبارة البحث المطلوبة:</span>
                <strong>{modalData.request.search_query}</strong>
              </div>
              <div className="availability-modal-summary-row">
                <span>الحالة الحالية:</span>
                <span className={`status-badge status-badge--${modalData.request.status}`}>
                  {AVAILABILITY_STATUS_MAP[modalData.request.status] || modalData.request.status}
                </span>
              </div>
            </div>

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
              <div className="availability-modal-field">
                <label htmlFor="modal-linked-product">المنتج المتوفر (اختياري)</label>
                <input
                  type="text"
                  placeholder="بحث سريع عن منتج..."
                  value={modalProductSearch}
                  onChange={(e) => setModalProductSearch(e.target.value)}
                  style={{ marginBottom: '8px' }}
                />
                <select
                  id="modal-linked-product"
                  value={modalData.linkedProductId}
                  onChange={(e) => setModalData({ ...modalData, linkedProductId: e.target.value })}
                >
                  <option value="">اختياري عند التوفر...</option>
                  {products
                    .filter((product) => !modalProductSearch || normalizeArabic(product.title).includes(normalizeArabic(modalProductSearch)))
                    .map((product) => (
                      <option key={product.id} value={product.id}>{product.title}</option>
                    ))
                  }
                </select>
                <p className="availability-modal-helper-text">حددي المنتج الذي تم توفيره للمتسوقة للرجوع إليه مستقبلاً.</p>
              </div>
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

            <div className="availability-modal-field">
              <label htmlFor="modal-notes">ملاحظات داخلية (اختيارية)</label>
              <textarea
                id="modal-notes"
                value={modalData.notes}
                onChange={(e) => setModalData({ ...modalData, notes: e.target.value })}
                placeholder="اكتبي أي ملاحظات إدارية هنا للرجوع إليها..."
              />
              <p className="availability-modal-helper-text">هذه الملاحظات للاستخدام الإداري الداخلي فقط، ولن تظهر للعميل.</p>
            </div>
          </div>
          <footer className="availability-modal-footer">
            <button className="availability-modal-btn availability-modal-btn--cancel" type="button" onClick={() => setModalData(null)}>
              إلغاء
            </button>
            <button className="availability-modal-btn availability-modal-btn--submit" type="submit">
              تحديث الحالة
            </button>
          </footer>
        </form>
      </section>
    </div>
  )
}


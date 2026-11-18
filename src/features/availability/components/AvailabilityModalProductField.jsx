import { normalizeArabic } from '../../catalog/index.js'

export function AvailabilityModalProductField({
  modalData,
  setModalData,
  modalProductSearch,
  setModalProductSearch,
  products,
}) {
  return (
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
  )
}

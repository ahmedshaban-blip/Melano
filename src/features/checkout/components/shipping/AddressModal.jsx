import { AddressModalFields } from './AddressModalFields.jsx'
import { AddressModalFooter } from './AddressModalFooter.jsx'

export default function AddressModal({
  editingAddress,
  addressModalForm,
  setAddressModalForm,
  onClose,
  onSubmit,
}) {
  return (
    <div className="order-details-modal" role="dialog" aria-modal="true" aria-labelledby="address-modal-title">
      <div className="order-details-modal__backdrop" onClick={onClose} />
      <section className="order-details-modal__panel" style={{ maxWidth: '500px' }}>
        <header className="order-details-modal__header">
          <h2 id="address-modal-title">{editingAddress ? 'تعديل العنوان' : 'إضافة عنوان جديد'}</h2>
          <button className="order-details-modal__close" type="button" aria-label="إغلاق" onClick={onClose}>×</button>
        </header>

        <form onSubmit={onSubmit} className="order-details-modal__body" dir="rtl" style={{ display: 'grid', gap: 'var(--space-3)' }}>
          <AddressModalFields addressModalForm={addressModalForm} setAddressModalForm={setAddressModalForm} />

          <AddressModalFooter
            addressModalForm={addressModalForm}
            setAddressModalForm={setAddressModalForm}
            editingAddress={editingAddress}
            onClose={onClose}
          />
        </form>
      </section>
    </div>
  )
}

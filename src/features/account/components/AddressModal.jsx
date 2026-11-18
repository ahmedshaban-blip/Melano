import { AddressContactFields } from './address-modal/AddressContactFields.jsx'
import { AddressLocationFields } from './address-modal/AddressLocationFields.jsx'
import { AddressModalActions } from './address-modal/AddressModalActions.jsx'

export function AddressModal({ addressForm, editingAddress, onChangeAddressForm, onClose, onSave }) {
    return (
        <div className="order-details-modal" role="dialog" aria-modal="true" aria-labelledby="address-modal-title">
            <div className="order-details-modal__backdrop" onClick={onClose} />
            <section className="order-details-modal__panel" style={{ maxWidth: '500px' }}>
                <header className="order-details-modal__header">
                    <h2 id="address-modal-title">{editingAddress ? 'تعديل العنوان' : 'إضافة عنوان جديد'}</h2>
                    <button className="order-details-modal__close" type="button" aria-label="إغلاق" onClick={onClose}>×</button>
                </header>

                <form onSubmit={onSave} className="order-details-modal__body" dir="rtl" style={{ display: 'grid', gap: 'var(--space-3)' }}>
                    <AddressContactFields addressForm={addressForm} onChangeAddressForm={onChangeAddressForm} />
                    <AddressLocationFields
                        addressForm={addressForm}
                        editingAddress={editingAddress}
                        onChangeAddressForm={onChangeAddressForm}
                    />
                    <AddressModalActions onClose={onClose} />
                </form>
            </section>
        </div>
    )
}

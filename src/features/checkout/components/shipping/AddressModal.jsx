import AddressModalField from './AddressModalField.jsx'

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
          <AddressModalField
            id="addr-title"
            label="اسم العنوان (مثلاً: المنزل، العمل)"
            value={addressModalForm.title}
            onChange={(e) => setAddressModalForm({ ...addressModalForm, title: e.target.value })}
            placeholder="مثال: المنزل"
          />

          <AddressModalField
            id="addr-recipient"
            label="اسم المستلم *"
            value={addressModalForm.recipient}
            onChange={(e) => setAddressModalForm({ ...addressModalForm, recipient: e.target.value })}
            required
            placeholder="الاسم الكامل للمستلم"
          />

          <AddressModalField
            id="addr-phone"
            label="رقم الهاتف (الواتساب) *"
            value={addressModalForm.phone}
            onChange={(e) => setAddressModalForm({ ...addressModalForm, phone: e.target.value })}
            required
            placeholder="مثال: 01012345678"
            extraInputStyle={{ textAlign: 'right' }}
            extraInputProps={{
              type: 'tel',
              pattern: '^01[0125][0-9]{8}$',
              title: 'يرجى إدخال رقم هاتف محمول مصري صحيح مكون من 11 رقماً ويبدأ بـ 010 أو 011 أو 012 أو 015',
              dir: 'ltr'
            }}
          />

          <AddressModalField
            id="addr-street"
            label="العنوان بالتفصيل *"
            value={addressModalForm.street}
            onChange={(e) => setAddressModalForm({ ...addressModalForm, street: e.target.value })}
            required
            placeholder="اسم الشارع، رقم المبنى، رقم الشقة"
          />

          <AddressModalField
            id="addr-city"
            label="المحافظة / المدينة *"
            value={addressModalForm.city}
            onChange={(e) => setAddressModalForm({ ...addressModalForm, city: e.target.value })}
            required
            placeholder="مثال: القاهرة"
          />

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: 'var(--space-1)' }}>
            <input
              type="checkbox"
              id="addr-default"
              checked={addressModalForm.isDefault}
              onChange={(e) => setAddressModalForm({ ...addressModalForm, isDefault: e.target.checked })}
              disabled={editingAddress?.isDefault}
              style={{ width: '1.25rem', height: '1.25rem', accentColor: 'var(--color-primary)' }}
            />
            <label htmlFor="addr-default" style={{ userSelect: 'none', cursor: 'pointer' }}>تعيين كعنوان شحن افتراضي</label>
          </div>

          <div style={{ display: 'flex', gap: 'var(--space-2)', marginTop: 'var(--space-3)' }}>
            <button type="submit" className="button button--primary" style={{ flex: 1, minHeight: '48px' }}>
              حفظ العنوان
            </button>
            <button type="button" className="button button--outline" onClick={onClose} style={{ flex: 1, minHeight: '48px', border: '1px solid var(--color-outline)', background: 'transparent', color: 'var(--color-on-surface)' }}>
              إلغاء
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}
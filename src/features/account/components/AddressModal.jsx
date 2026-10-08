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
          <div className="account-form-group" style={{ display: 'grid', gap: '4px' }}>
            <label htmlFor="addr-title" style={{ fontWeight: '600' }}>اسم العنوان (مثلاً: المنزل، العمل)</label>
            <input
              type="text"
              id="addr-title"
              value={addressForm.title}
              onChange={(e) => onChangeAddressForm({ ...addressForm, title: e.target.value })}
              placeholder="مثال: المنزل"
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid var(--color-outline-variant)',
                borderRadius: 'var(--radius-md)',
                background: 'var(--color-surface)'
              }}
            />
          </div>

          <div className="account-form-group" style={{ display: 'grid', gap: '4px' }}>
            <label htmlFor="addr-recipient" style={{ fontWeight: '600' }}>اسم المستلم *</label>
            <input
              type="text"
              id="addr-recipient"
              value={addressForm.recipient}
              onChange={(e) => onChangeAddressForm({ ...addressForm, recipient: e.target.value })}
              required
              placeholder="الاسم الكامل للمستلم"
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid var(--color-outline-variant)',
                borderRadius: 'var(--radius-md)',
                background: 'var(--color-surface)'
              }}
            />
          </div>

          <div className="account-form-group" style={{ display: 'grid', gap: '4px' }}>
            <label htmlFor="addr-phone" style={{ fontWeight: '600' }}>رقم الهاتف *</label>
            <input
              type="text"
              id="addr-phone"
              value={addressForm.phone}
              onChange={(e) => onChangeAddressForm({ ...addressForm, phone: e.target.value })}
              required
              dir="ltr"
              placeholder="مثال: 01012345678"
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid var(--color-outline-variant)',
                borderRadius: 'var(--radius-md)',
                background: 'var(--color-surface)',
                textAlign: 'right'
              }}
            />
          </div>

          <div className="account-form-group" style={{ display: 'grid', gap: '4px' }}>
            <label htmlFor="addr-street" style={{ fontWeight: '600' }}>العنوان بالتفصيل *</label>
            <input
              type="text"
              id="addr-street"
              value={addressForm.street}
              onChange={(e) => onChangeAddressForm({ ...addressForm, street: e.target.value })}
              required
              placeholder="اسم الشارع، رقم المبنى، رقم الشقة"
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid var(--color-outline-variant)',
                borderRadius: 'var(--radius-md)',
                background: 'var(--color-surface)'
              }}
            />
          </div>

          <div className="account-form-group" style={{ display: 'grid', gap: '4px' }}>
            <label htmlFor="addr-city" style={{ fontWeight: '600' }}>المحافظة / المدينة *</label>
            <input
              type="text"
              id="addr-city"
              value={addressForm.city}
              onChange={(e) => onChangeAddressForm({ ...addressForm, city: e.target.value })}
              required
              placeholder="مثال: القاهرة"
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid var(--color-outline-variant)',
                borderRadius: 'var(--radius-md)',
                background: 'var(--color-surface)'
              }}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: 'var(--space-1)' }}>
            <input
              type="checkbox"
              id="addr-default"
              checked={addressForm.isDefault}
              onChange={(e) => onChangeAddressForm({ ...addressForm, isDefault: e.target.checked })}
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

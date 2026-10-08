export default function ShippingAddressEditor({ addressForm, setAddressForm, onToggleEdit }) {
  return (
    <div className="payment-address-form">
      <div className="payment-address-grid">
        <div className="field">
          <label htmlFor="shipping-name">الاسم الكامل</label>
          <input
            type="text"
            id="shipping-name"
            value={addressForm.name}
            onChange={(e) => setAddressForm({ ...addressForm, name: e.target.value })}
            required
            placeholder="مثال: أحمد محمد"
          />
        </div>
        <div className="field">
          <label htmlFor="shipping-phone">رقم الهاتف (الواتساب) *</label>
          <input
            type="tel"
            id="shipping-phone"
            value={addressForm.phone}
            onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })}
            required
            pattern="^01[0125][0-9]{8}$"
            title="يرجى إدخال رقم هاتف محمول مصري صحيح مكون من 11 رقماً ويبدأ بـ 010 أو 011 أو 012 أو 015"
            style={{ direction: 'ltr', textAlign: 'right' }}
            placeholder="مثال: 01012345678"
          />
        </div>
      </div>
      <div className="field" style={{ marginTop: 'var(--space-3)' }}>
        <label htmlFor="shipping-address">العنوان بالتفصيل</label>
        <input
          type="text"
          id="shipping-address"
          value={addressForm.address}
          onChange={(e) => setAddressForm({ ...addressForm, address: e.target.value })}
          required
          placeholder="المحافظة، المدينة، اسم الشارع، رقم المبنى والشقة"
        />
      </div>
      <button
        type="button"
        className="payment-address-save-toggle"
        disabled={!addressForm.name.trim() || !addressForm.phone.trim() || !addressForm.address.trim()}
        onClick={onToggleEdit}
      >
        تأكيد العنوان
      </button>
    </div>
  )
}
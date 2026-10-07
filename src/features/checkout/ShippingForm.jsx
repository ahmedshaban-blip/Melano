export default function ShippingForm({
  user,
  addresses,
  selectedAddressId,
  addressModalOpen,
  setAddressModalOpen,
  editingAddress,
  addressModalForm,
  setAddressModalForm,
  addressToDeleteId,
  setAddressToDeleteId,
  addressForm,
  setAddressForm,
  isEditingAddress,
  setIsEditingAddress,
  handleSelectAddress,
  handleOpenAddAddress,
  handleOpenEditAddress,
  handleSaveAddress,
  handleDeleteAddress,
  handleConfirmDeleteAddress,
}) {
  return (
    <>
      <section className="payment-address" aria-labelledby="shipping-address-title">
        <h2 id="shipping-address-title">عنوان الشحن</h2>

        {user && (
          <div className="checkout-addresses-block" style={{ marginBottom: 'var(--space-3)', display: 'grid', gap: 'var(--space-2)' }}>
            <p style={{ fontWeight: '600', margin: 0 }}>اختر من عناوينك المسجلة:</p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 'var(--space-2)' }}>
              {addresses.map((address) => {
                const isSelected = selectedAddressId === address.id
                return (
                  <div
                    key={address.id}
                    onClick={() => handleSelectAddress(address)}
                    style={{
                      border: isSelected ? '2px solid var(--color-primary)' : '1px solid var(--color-outline-variant)',
                      borderRadius: 'var(--radius-md)',
                      padding: '1rem',
                      cursor: 'pointer',
                      background: isSelected ? 'rgba(212, 175, 55, 0.05)' : 'var(--color-surface)',
                      position: 'relative',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      gap: '0.5rem',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <input
                          type="radio"
                          name="selectedCheckoutAddress"
                          checked={isSelected}
                          onChange={() => handleSelectAddress(address)}
                          style={{ accentColor: 'var(--color-primary)', margin: 0 }}
                        />
                        <strong style={{ fontSize: '0.95rem' }}>{address.title}</strong>
                      </div>
                      <div style={{ display: 'flex', gap: '4px' }}>
                        <button
                          type="button"
                          onClick={(e) => handleOpenEditAddress(address, e)}
                          style={{ background: 'transparent', border: 0, color: 'var(--color-primary)', cursor: 'pointer', display: 'flex', alignItems: 'center', padding: '2px' }}
                          title="تعديل"
                        >
                          <span className="material-symbols-outlined" style={{ fontSize: '1rem' }}>edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={(e) => handleDeleteAddress(address.id, e)}
                          style={{ background: 'transparent', border: 0, color: 'var(--color-error)', cursor: 'pointer', display: 'flex', alignItems: 'center', padding: '2px' }}
                          title="حذف"
                        >
                          <span className="material-symbols-outlined" style={{ fontSize: '1rem' }}>delete</span>
                        </button>
                      </div>
                    </div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--color-on-surface-variant)', lineHeight: 1.4 }}>
                      <p style={{ margin: 0, fontWeight: 'bold' }}>{address.recipient}</p>
                      <p style={{ margin: 0 }}>{address.street}, {address.city}</p>
                      <p style={{ margin: 0, direction: 'ltr', textAlign: 'right' }}>{address.phone}</p>
                    </div>
                  </div>
                )
              })}

              <button
                type="button"
                onClick={handleOpenAddAddress}
                style={{
                  border: '1px dashed var(--color-primary)',
                  borderRadius: 'var(--radius-md)',
                  padding: '1rem',
                  cursor: 'pointer',
                  background: 'transparent',
                  color: 'var(--color-primary)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.25rem',
                  fontWeight: '600',
                  minHeight: '100px'
                }}
              >
                <span className="material-symbols-outlined">add_location_alt</span>
                <span>إضافة عنوان جديد</span>
              </button>
            </div>
          </div>
        )}

        {isEditingAddress ? (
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
              onClick={() => setIsEditingAddress(false)}
            >
              تأكيد العنوان
            </button>
          </div>
        ) : (
          <div className="payment-address-display">
            <dl>
              <div>
                <dt>الاسم الكامل</dt>
                <dd>{addressForm.name}</dd>
              </div>
              <div>
                <dt>رقم الهاتف</dt>
                <dd>{addressForm.phone}</dd>
              </div>
              <div className="payment-address__wide">
                <dt>العنوان بالتفصيل</dt>
                <dd>{addressForm.address}</dd>
              </div>
            </dl>
            <button
              type="button"
              className="payment-address-edit-toggle"
              onClick={() => setIsEditingAddress(true)}
            >
              تعديل العنوان
            </button>
          </div>
        )}
      </section>

      {addressModalOpen && (
        <div className="order-details-modal" role="dialog" aria-modal="true" aria-labelledby="address-modal-title">
          <div className="order-details-modal__backdrop" onClick={() => setAddressModalOpen(false)} />
          <section className="order-details-modal__panel" style={{ maxWidth: '500px' }}>
            <header className="order-details-modal__header">
              <h2 id="address-modal-title">{editingAddress ? 'تعديل العنوان' : 'إضافة عنوان جديد'}</h2>
              <button className="order-details-modal__close" type="button" aria-label="إغلاق" onClick={() => setAddressModalOpen(false)}>×</button>
            </header>

            <form onSubmit={handleSaveAddress} className="order-details-modal__body" dir="rtl" style={{ display: 'grid', gap: 'var(--space-3)' }}>
              <div className="account-form-group" style={{ display: 'grid', gap: '4px' }}>
                <label htmlFor="addr-title" style={{ fontWeight: '600' }}>اسم العنوان (مثلاً: المنزل، العمل)</label>
                <input
                  type="text"
                  id="addr-title"
                  value={addressModalForm.title}
                  onChange={(e) => setAddressModalForm({ ...addressModalForm, title: e.target.value })}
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
                  value={addressModalForm.recipient}
                  onChange={(e) => setAddressModalForm({ ...addressModalForm, recipient: e.target.value })}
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
                <label htmlFor="addr-phone" style={{ fontWeight: '600' }}>رقم الهاتف (الواتساب) *</label>
                <input
                  type="tel"
                  id="addr-phone"
                  value={addressModalForm.phone}
                  onChange={(e) => setAddressModalForm({ ...addressModalForm, phone: e.target.value })}
                  required
                  pattern="^01[0125][0-9]{8}$"
                  title="يرجى إدخال رقم هاتف محمول مصري صحيح مكون من 11 رقماً ويبدأ بـ 010 أو 011 أو 012 أو 015"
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
                  value={addressModalForm.street}
                  onChange={(e) => setAddressModalForm({ ...addressModalForm, street: e.target.value })}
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
                  value={addressModalForm.city}
                  onChange={(e) => setAddressModalForm({ ...addressModalForm, city: e.target.value })}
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
                <button type="button" className="button button--outline" onClick={() => setAddressModalOpen(false)} style={{ flex: 1, minHeight: '48px', border: '1px solid var(--color-outline)', background: 'transparent', color: 'var(--color-on-surface)' }}>
                  إلغاء
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
      {addressToDeleteId && (
        <div className="order-details-modal" role="dialog" aria-modal="true" aria-labelledby="delete-confirm-title">
          <div className="order-details-modal__backdrop" onClick={() => setAddressToDeleteId(null)} />
          <section className="order-details-modal__panel" style={{ maxWidth: '400px', padding: '2rem', textAlign: 'center', borderRadius: 'var(--radius-xl)' }}>
            <span className="material-symbols-outlined" style={{ fontSize: '3.5rem', color: '#ba1a1a', marginBottom: '1rem' }}>delete_forever</span>
            <h2 id="delete-confirm-title" style={{ fontSize: 'var(--font-size-headline-sm)', marginBottom: '0.75rem', fontFamily: 'var(--font-heading)' }}>حذف العنوان</h2>
            <p style={{ color: 'var(--color-on-surface-variant)', fontSize: 'var(--font-size-body-md)', marginBottom: '2rem', lineHeight: 1.6 }}>
              هل أنتِ متأكدة من رغبتكِ في حذف هذا العنوان؟ لا يمكن التراجع عن هذا الإجراء بعد إتمامه.
            </p>
            <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
              <button
                onClick={handleConfirmDeleteAddress}
                className="button button--primary"
                style={{ flex: 1, minHeight: '48px', background: '#ba1a1a', borderColor: '#ba1a1a', color: '#ffffff' }}
              >
                نعم، احذف
              </button>
              <button
                onClick={() => setAddressToDeleteId(null)}
                className="button button--outline"
                style={{ flex: 1, minHeight: '48px', border: '1px solid var(--color-outline)', background: 'transparent', color: 'var(--color-on-surface)' }}
              >
                إلغاء
              </button>
            </div>
          </section>
        </div>
      )}
    </>
  )
}

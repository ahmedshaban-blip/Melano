export function AddressLocationFields({ addressForm, editingAddress, onChangeAddressForm }) {
    return (
        <>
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
        </>
    )
}

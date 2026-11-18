export function AddressContactFields({ addressForm, onChangeAddressForm }) {
    return (
        <>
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
        </>
    )
}

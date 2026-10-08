export function AccountAddressesSection({ addresses, onAddAddress, onDeleteAddress, onEditAddress }) {
  return (
    <section className="account-addresses-section">
      <div className="addresses-grid">
        <div className="address-card address-card--add-new" onClick={onAddAddress} style={{ cursor: 'pointer' }}>
          <span className="material-symbols-outlined">add_location_alt</span>
          <p>إضافة عنوان جديد</p>
        </div>

        {addresses.map((address) => (
          <div key={address.id} className="address-card">
            <div className="address-card-header">
              <div>
                {address.isDefault && <span className="address-default-badge">افتراضي</span>}
                <h3>{address.title}</h3>
              </div>
              <div className="address-card-actions" style={{ display: 'flex', gap: '0.5rem' }}>
                <button
                  onClick={() => onEditAddress(address)}
                  style={{
                    background: 'transparent',
                    border: '0',
                    color: 'var(--color-primary)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    padding: '0.25rem'
                  }}
                  title="تعديل"
                >
                  <span className="material-symbols-outlined" style={{ fontSize: '1.2rem' }}>edit</span>
                </button>
                <button
                  onClick={() => onDeleteAddress(address.id)}
                  style={{
                    background: 'transparent',
                    border: '0',
                    color: 'var(--color-error)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    padding: '0.25rem'
                  }}
                  title="حذف"
                >
                  <span className="material-symbols-outlined" style={{ fontSize: '1.2rem' }}>delete</span>
                </button>
              </div>
            </div>
            <div className="address-card-body">
              <p className="recipient-name">{address.recipient}</p>
              <p>{address.street}</p>
              <p>{address.city}</p>
              <p className="phone-number" style={{ direction: 'ltr', textAlign: 'right' }}>
                {address.phone}
              </p>
            </div>
            <div className="address-card-hover-overlay"></div>
          </div>
        ))}
      </div>
    </section>
  )
}

export function AccountAddressesSection({ addresses, onAddAddress, onDeleteAddress, onEditAddress }) {
  return (
    <section className="account-addresses-section">
      <div className="addresses-grid">
        <button type="button" className="address-card address-card--add-new" onClick={onAddAddress} style={{ cursor: 'pointer', width: '100%' }}>
          <span className="material-symbols-outlined">add_location_alt</span>
          <p>إضافة عنوان جديد</p>
        </button>

        {addresses.map((address) => (
          <div key={address.id} className="address-card">
            <div className="address-card-header">
              <div>
                {address.isDefault && <span className="address-default-badge">افتراضي</span>}
                <h3>{address.title}</h3>
              </div>
              <div className="address-card-actions">
                <button
                  type="button"
                  className="address-icon-btn"
                  onClick={() => onEditAddress(address)}
                  aria-label={`تعديل عنوان ${address.title}`}
                  title="تعديل"
                >
                  <span className="material-symbols-outlined">edit</span>
                </button>
                <button
                  type="button"
                  className="address-icon-btn address-icon-btn--danger"
                  onClick={() => onDeleteAddress(address.id)}
                  aria-label={`حذف عنوان ${address.title}`}
                  title="حذف"
                >
                  <span className="material-symbols-outlined">delete</span>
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
          </div>
        ))}
      </div>
    </section>
  )
}

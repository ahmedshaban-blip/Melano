import SavedAddressCard from './SavedAddressCard.jsx'

export default function SavedAddressesList({
  addresses,
  selectedAddressId,
  onSelectAddress,
  onOpenAddAddress,
  onOpenEditAddress,
  onDeleteAddress,
}) {
  return (
    <div className="checkout-addresses-block" style={{ marginBottom: 'var(--space-3)', display: 'grid', gap: 'var(--space-2)' }}>
      <p style={{ fontWeight: '600', margin: 0 }}>اختر من عناوينك المسجلة:</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 'var(--space-2)' }}>
        {addresses.map((address) => (
          <SavedAddressCard
            key={address.id}
            address={address}
            isSelected={selectedAddressId === address.id}
            onSelect={() => onSelectAddress(address)}
            onEdit={onOpenEditAddress}
            onDelete={onDeleteAddress}
          />
        ))}

        <button
          type="button"
          onClick={onOpenAddAddress}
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
  )
}
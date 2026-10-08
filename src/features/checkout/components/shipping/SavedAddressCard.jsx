export default function SavedAddressCard({
  address,
  isSelected,
  onSelect,
  onEdit,
  onDelete,
}) {
  return (
    <div
      onClick={onSelect}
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
            onChange={onSelect}
            style={{ accentColor: 'var(--color-primary)', margin: 0 }}
          />
          <strong style={{ fontSize: '0.95rem' }}>{address.title}</strong>
        </div>
        <div style={{ display: 'flex', gap: '4px' }}>
          <button
            type="button"
            onClick={(e) => onEdit(address, e)}
            style={{ background: 'transparent', border: 0, color: 'var(--color-primary)', cursor: 'pointer', display: 'flex', alignItems: 'center', padding: '2px' }}
            title="تعديل"
          >
            <span className="material-symbols-outlined" style={{ fontSize: '1rem' }}>edit</span>
          </button>
          <button
            type="button"
            onClick={(e) => onDelete(address.id, e)}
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
}
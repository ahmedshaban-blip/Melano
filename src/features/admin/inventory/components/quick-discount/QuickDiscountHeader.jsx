export function QuickDiscountHeader({ productTitle, isSaving, onClose }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <div style={{
          width: '42px', height: '42px', borderRadius: '10px',
          backgroundColor: 'var(--color-primary-container)',
          color: 'var(--color-on-primary-container)',
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <span className="material-symbols-outlined" style={{ fontSize: '22px' }}>sell</span>
        </div>
        <div>
          <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 'bold' }}>خصم سريع / تعديل السعر</h3>
          <p style={{ margin: 0, fontSize: '12px', color: 'var(--color-on-surface-variant)' }}>{productTitle}</p>
        </div>
      </div>
      <button onClick={onClose} disabled={isSaving} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-outline)' }}>
        <span className="material-symbols-outlined">close</span>
      </button>
    </div>
  )
}
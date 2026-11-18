export function BulkDiscountHeader({ onClose, isProcessing }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span className="material-symbols-outlined" style={{ color: 'var(--color-primary)', fontSize: '24px' }}>percent</span>
        <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 'bold' }}>تطبيق تخفيض موحد</h3>
      </div>
      <button onClick={onClose} disabled={isProcessing} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
        <span className="material-symbols-outlined">close</span>
      </button>
    </div>
  )
}

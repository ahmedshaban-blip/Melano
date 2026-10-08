export function QuickDiscountModeTabs({ mode, onSelectMode }) {
  return (
    <div style={{
      display: 'flex', backgroundColor: 'var(--color-surface-container-low, #f7f5f0)',
      padding: '4px', borderRadius: '12px', gap: '4px', border: '1px solid rgba(208, 197, 175, 0.2)'
    }}>
      <button
        type="button"
        onClick={() => onSelectMode('percent')}
        style={{
          flex: 1, padding: '8px 12px', borderRadius: '8px', border: 'none',
          backgroundColor: mode === 'percent' ? '#ffffff' : 'transparent',
          color: mode === 'percent' ? 'var(--color-primary)' : 'var(--color-on-surface-variant)',
          fontWeight: mode === 'percent' ? 'bold' : '500',
          fontSize: '13px', cursor: 'pointer', boxShadow: mode === 'percent' ? '0 2px 6px rgba(0,0,0,0.06)' : 'none',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px'
        }}
      >
        <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>percent</span>
        نسبة مئوية (%)
      </button>
      <button
        type="button"
        onClick={() => onSelectMode('direct')}
        style={{
          flex: 1, padding: '8px 12px', borderRadius: '8px', border: 'none',
          backgroundColor: mode === 'direct' ? '#ffffff' : 'transparent',
          color: mode === 'direct' ? 'var(--color-primary)' : 'var(--color-on-surface-variant)',
          fontWeight: mode === 'direct' ? 'bold' : '500',
          fontSize: '13px', cursor: 'pointer', boxShadow: mode === 'direct' ? '0 2px 6px rgba(0,0,0,0.06)' : 'none',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px'
        }}
      >
        <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>payments</span>
        سعر مباشر (ج.م)
      </button>
    </div>
  )
}
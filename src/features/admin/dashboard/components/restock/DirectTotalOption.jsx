export function DirectTotalOption({ totalTargetQty, onTotalChange }) {
  return (
    <div style={{ backgroundColor: 'rgba(210, 121, 175, 0.08)', border: '1px solid rgba(210, 121, 175, 0.25)', borderRadius: '12px', padding: '14px' }}>
      <label style={{ fontSize: '13px', fontWeight: 'bold', color: 'var(--color-primary)', display: 'block', marginBottom: '8px' }}>
        ✏️ إجمالي كمية المخزون الجديدة المباشرة:
      </label>
      <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
        <input
          type="number"
          min="0"
          placeholder="مثال: 50"
          value={totalTargetQty}
          onChange={onTotalChange}
          style={{
            flex: 1,
            height: '42px',
            border: '1px solid var(--color-outline)',
            borderRadius: 'var(--radius-md)',
            textAlign: 'center',
            fontSize: '18px',
            fontWeight: 'bold',
            backgroundColor: 'var(--color-surface)',
            color: 'var(--color-on-surface)'
          }}
        />
        <span style={{ fontSize: '13px', fontWeight: '600', color: 'var(--color-on-surface-variant)' }}>قطعة في المخزن</span>
      </div>
    </div>
  )
}

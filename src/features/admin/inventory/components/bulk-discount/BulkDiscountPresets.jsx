const presets = [5, 10, 15, 20, 25, 50]

export function BulkDiscountPresets({ percent, setPercent }) {
  return (
    <div>
      <span style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: 'var(--color-on-surface-variant)', marginBottom: '6px' }}>خيارات سريعة:</span>
      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
        {presets.map(p => (
          <button
            key={p}
            type="button"
            onClick={() => setPercent(p)}
            style={{
              padding: '6px 12px',
              borderRadius: '6px',
              border: '1px solid var(--color-outline-variant)',
              backgroundColor: percent === p ? 'var(--color-primary-container)' : 'transparent',
              color: percent === p ? 'var(--color-on-primary-container)' : 'var(--color-on-surface)',
              cursor: 'pointer',
              fontSize: '12px',
              fontWeight: percent === p ? 'bold' : 'normal'
            }}
          >
            {p}%
          </button>
        ))}
      </div>
    </div>
  )
}

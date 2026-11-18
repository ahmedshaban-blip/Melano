const QUICK_AMOUNTS = [5, 10, 20, 50, 100]

export function QuickAddButtons({ restockAmount, onQuickAdd }) {
  return (
    <div>
      <label style={{ fontSize: '12px', fontWeight: 'bold', color: 'var(--color-on-surface-variant)', display: 'block', marginBottom: '8px', textAlign: 'right' }}>
        إضافة سريعة:
      </label>
      <div style={{ display: 'flex', gap: '8px', direction: 'rtl' }}>
        {QUICK_AMOUNTS.map(amt => (
          <button
            key={amt}
            type="button"
            onClick={() => onQuickAdd(amt)}
            style={{
              flex: 1,
              padding: '8px 0',
              border: restockAmount === amt ? '2px solid var(--color-primary)' : '1px solid var(--color-outline-variant)',
              borderRadius: 'var(--radius-md)',
              backgroundColor: restockAmount === amt ? 'var(--color-primary-container)' : 'var(--color-surface)',
              color: restockAmount === amt ? 'var(--color-on-primary-container)' : 'var(--color-on-surface)',
              cursor: 'pointer',
              fontWeight: '700',
              fontSize: '12px',
              transition: 'all 0.2s'
            }}
          >
            +{amt}
          </button>
        ))}
      </div>
    </div>
  )
}

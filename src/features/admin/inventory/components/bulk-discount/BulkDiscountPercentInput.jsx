export function BulkDiscountPercentInput({ percent, setPercent }) {
  return (
    <div>
      <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '8px' }}>نسبة التخفيض (%)</label>
      <div style={{ display: 'flex', gap: '8px' }}>
        <input
          type="number"
          min="1"
          max="99"
          value={percent}
          onChange={(e) => setPercent(e.target.value)}
          placeholder="10"
          required
          style={{
            flex: 1, padding: '10px 14px', borderRadius: '8px',
            border: '1px solid var(--color-outline-variant)', background: 'var(--color-surface-container-lowest)',
            fontSize: '16px', fontWeight: 'bold', textAlign: 'center'
          }}
        />
        <span style={{ display: 'flex', alignItems: 'center', fontSize: '16px', fontWeight: 'bold' }}>%</span>
      </div>
    </div>
  )
}

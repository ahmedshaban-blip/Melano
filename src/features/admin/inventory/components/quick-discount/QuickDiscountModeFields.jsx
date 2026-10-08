const PERCENT_PRESETS = [5, 10, 15, 20, 25, 30, 50]

export function QuickDiscountModeFields({
  mode,
  originalPriceInput,
  setOriginalPriceInput,
  percent,
  setPercent,
  sellingPriceInput,
  setSellingPriceInput,
}) {
  return mode === 'percent' ? (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <div>
        <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>
          السعر الأساسي الأصلي (ج.م)
        </label>
        <input
          type="number"
          min="1"
          value={originalPriceInput}
          onChange={(e) => setOriginalPriceInput(e.target.value)}
          style={{
            width: '100%', padding: '10px 14px', borderRadius: '8px',
            border: '1px solid var(--color-outline-variant)', fontSize: '14px',
            backgroundColor: 'var(--color-surface-container-lowest)'
          }}
        />
      </div>

      <div>
        <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>
          نسبة الخصم المراد تطبيقها (%)
        </label>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <input
            type="number"
            min="1"
            max="99"
            value={percent}
            onChange={(e) => setPercent(e.target.value)}
            required
            style={{
              flex: 1, padding: '10px 14px', borderRadius: '8px',
              border: '1px solid var(--color-outline-variant)', fontSize: '16px',
              fontWeight: 'bold', textAlign: 'center',
              backgroundColor: 'var(--color-surface-container-lowest)'
            }}
          />
          <span style={{ fontSize: '16px', fontWeight: 'bold' }}>%</span>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
        {PERCENT_PRESETS.map(p => (
          <button
            key={p}
            type="button"
            onClick={() => setPercent(p)}
            style={{
              padding: '5px 10px', borderRadius: '6px',
              border: '1px solid var(--color-outline-variant)',
              backgroundColor: percent === p ? 'var(--color-primary-container)' : 'transparent',
              color: percent === p ? 'var(--color-on-primary-container)' : 'var(--color-on-surface)',
              cursor: 'pointer', fontSize: '12px', fontWeight: percent === p ? 'bold' : 'normal'
            }}
          >
            {p}%
          </button>
        ))}
      </div>
    </div>
  ) : (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <div>
        <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>
          السعر الأصلي قبل الخصم (ج.م)
        </label>
        <input
          type="number"
          min="0"
          placeholder="أدخل السعر قبل الخصم..."
          value={originalPriceInput}
          onChange={(e) => setOriginalPriceInput(e.target.value)}
          style={{
            width: '100%', padding: '10px 14px', borderRadius: '8px',
            border: '1px solid var(--color-outline-variant)', fontSize: '15px',
            backgroundColor: 'var(--color-surface-container-lowest)'
          }}
        />
      </div>

      <div>
        <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>
          سعر البيع النهائي بعد الخصم (ج.م) *
        </label>
        <input
          type="number"
          min="1"
          required
          placeholder="أدخل السعر الحالي..."
          value={sellingPriceInput}
          onChange={(e) => setSellingPriceInput(e.target.value)}
          style={{
            width: '100%', padding: '10px 14px', borderRadius: '8px',
            border: '1px solid var(--color-primary)', fontSize: '16px', fontWeight: 'bold',
            backgroundColor: 'var(--color-surface-container-lowest)'
          }}
        />
      </div>
    </div>
  )
}
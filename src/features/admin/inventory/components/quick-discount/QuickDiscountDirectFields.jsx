export function QuickDiscountDirectFields({
  originalPriceInput,
  setOriginalPriceInput,
  sellingPriceInput,
  setSellingPriceInput,
}) {
  return (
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

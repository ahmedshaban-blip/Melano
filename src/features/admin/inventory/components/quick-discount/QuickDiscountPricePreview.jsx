export function QuickDiscountPricePreview({
  finalSellingPrice,
  finalOriginalPrice,
  hasDiscount,
  savingsAmount,
  discountPercent,
}) {
  return (
    <div style={{
      backgroundColor: 'var(--color-surface-container-low, #fffbfc)',
      border: '1px solid rgba(210, 121, 175, 0.3)', borderRadius: '12px', padding: '14px 18px',
      display: 'flex', justifyContent: 'space-between', alignItems: 'center'
    }}>
      <div>
        <span style={{ display: 'block', fontSize: '11px', color: 'var(--color-on-surface-variant)', marginBottom: '2px' }}>معاينة السعر النهائي للمنتج:</span>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
          <span style={{ fontSize: '20px', fontWeight: 'bold', color: 'var(--color-primary)' }}>
            {finalSellingPrice} ج.م
          </span>
          {hasDiscount && (
            <span style={{ fontSize: '13px', color: 'var(--color-outline)', textDecoration: 'line-through' }}>
              {finalOriginalPrice} ج.م
            </span>
          )}
        </div>
      </div>

      {hasDiscount ? (
        <div style={{ textAlign: 'left' }}>
          <span style={{
            backgroundColor: 'var(--color-primary-container)', color: 'var(--color-on-primary-container)',
            padding: '4px 8px', borderRadius: '6px', fontSize: '12px', fontWeight: 'bold'
          }}>
            خصم {discountPercent}%
          </span>
          <span style={{ display: 'block', fontSize: '11px', color: 'var(--color-success, #1e7e34)', marginTop: '4px', fontWeight: '500' }}>
            توفير {savingsAmount} ج.م
          </span>
        </div>
      ) : (
        <span style={{ fontSize: '12px', color: 'var(--color-on-surface-variant)' }}>بدون خصم (السعر الأساسي)</span>
      )}
    </div>
  )
}
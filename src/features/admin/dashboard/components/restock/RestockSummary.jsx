export function RestockSummary({ currentQty, restockAmount, stockError }) {
  return (
    <>
      <div style={{ backgroundColor: 'var(--color-primary-container)', color: 'var(--color-on-primary-container)', padding: '14px 16px', borderRadius: 'var(--radius-md)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '14px', fontWeight: 'bold', direction: 'rtl' }}>
        <span>إجمالي الكمية النهائية بعد التعديل:</span>
        <span style={{ fontSize: '18px', color: 'var(--color-primary)' }}>{currentQty + Number(restockAmount || 0)} قطعة</span>
      </div>

      {stockError && (
        <div style={{ color: 'var(--color-error)', fontSize: '13px', textAlign: 'right' }}>
          {stockError}
        </div>
      )}
    </>
  )
}

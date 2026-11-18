export function BulkDiscountActions({ isProcessing, targetCount, percent, onClearDiscounts }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '12px' }}>
      <button
        type="submit"
        disabled={isProcessing || targetCount === 0}
        className="action-btn active"
        style={{
          padding: '12px', borderRadius: '8px', border: 'none', cursor: 'pointer',
          fontWeight: 'bold', fontSize: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px'
        }}
      >
        <span className="material-symbols-outlined text-[18px]">done_all</span>
        {isProcessing ? 'جاري تطبيق الخصم...' : `تطبيق خصم ${percent}% على المنتجات`}
      </button>

      <button
        type="button"
        disabled={isProcessing || targetCount === 0}
        onClick={onClearDiscounts}
        style={{
          padding: '10px', borderRadius: '8px', border: '1px solid var(--color-outline-variant)',
          backgroundColor: 'transparent', color: 'var(--color-error)', cursor: 'pointer',
          fontWeight: '600', fontSize: '13px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px'
        }}
      >
        <span className="material-symbols-outlined text-[18px]">restart_alt</span>
        إلغاء الخصومات عن المنتجات المعروضة
      </button>
    </div>
  )
}

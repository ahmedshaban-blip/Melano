export function RestockCurrentQuantity({ currentQty }) {
  return (
    <>
      <div className="drawer-detail-section" style={{ marginBottom: '24px' }}>
        <div className="drawer-detail-row">
          <span className="detail-label">المخزون الحالي بالمخزن</span>
          <span className="detail-val highlight-val" style={{ fontSize: '16px', fontWeight: 'bold' }}>{currentQty} قطعة</span>
        </div>
      </div>

      <h5 className="font-label-md text-on-surface" style={{ borderBottom: '1px solid rgba(210, 121, 175, 0.25)', paddingBottom: '8px', marginBottom: '16px', fontSize: '14px', fontWeight: 'bold' }}>
        خيارات تعديل المخزون المباشر
      </h5>
    </>
  )
}

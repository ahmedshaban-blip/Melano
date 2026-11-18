import { formatCurrency } from '../../../../catalog/index.js'

export function BrandSalesCard({ brandSales, isLoading }) {
  return (
    <div className="revenue-chart-card-wrapper" style={{ padding: '24px' }}>
      <h4>مبيعات العلامات التجارية</h4>
      <p style={{ fontSize: '11px', color: 'var(--color-on-surface-variant)', marginTop: '-8px', marginBottom: '20px' }}>
        توزيع الإيرادات ونسب المساهمة حسب البراند أو الماركة بالفترة
      </p>

      {isLoading ? (
        <div style={{ textAlign: 'center', padding: '20px' }}>تحميل مبيعات البراندات...</div>
      ) : brandSales.length === 0 ? (
        <div style={{ textAlign: 'center', color: 'var(--color-on-surface-variant)', padding: '20px' }}>لا توجد مبيعات للعلامات التجارية بعد.</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {brandSales.map((brandObj, idx) => (
            <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span style={{
                width: '12px',
                height: '12px',
                borderRadius: '50%',
                backgroundColor: brandObj.color,
                flexShrink: 0,
                border: '1px solid rgba(0,0,0,0.1)'
              }}></span>
              <span style={{ fontSize: '13px', width: '90px', fontWeight: '600', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {brandObj.brand}
              </span>
              <div style={{
                flexGrow: 1,
                height: '6px',
                backgroundColor: 'var(--color-surface-container-high)',
                borderRadius: 'var(--radius-full)',
                overflow: 'hidden'
              }}>
                <div style={{
                  width: `${brandObj.percentage}%`,
                  height: '100%',
                  backgroundColor: brandObj.color,
                  borderRadius: 'var(--radius-full)'
                }}></div>
              </div>
              <span style={{ fontSize: '12px', fontWeight: 'bold', width: '105px', textAlign: 'left', whiteSpace: 'nowrap' }}>
                {formatCurrency(brandObj.sales)} ({brandObj.percentage.toFixed(0)}%)
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

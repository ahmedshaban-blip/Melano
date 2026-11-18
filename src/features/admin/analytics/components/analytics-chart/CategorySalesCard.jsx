import { formatCurrency } from '../../../../catalog/index.js'

export function CategorySalesCard({ isLoading, categorySales }) {
  return (
    <div className="revenue-chart-card-wrapper" style={{ display: 'flex', flexDirection: 'column' }}>
      <div className="chart-header" style={{ marginBottom: '16px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <h4>مبيعات الفئات</h4>
          <p style={{ fontSize: '11px', color: 'var(--color-on-surface-variant)', margin: 0 }}>مساهمة كل فئة منتجات في إجمالي الإيرادات</p>
        </div>
      </div>

      <div style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', gap: '16px', justifyContent: 'center' }}>
        {isLoading ? (
          <div style={{ textAlign: 'center', color: 'var(--color-on-surface-variant)' }}>جاري معالجة الفئات...</div>
        ) : categorySales.length === 0 ? (
          <div style={{ textAlign: 'center', color: 'var(--color-on-surface-variant)' }}>لا توجد مبيعات فئات مسجلة.</div>
        ) : (
          categorySales.map((cat, index) => {
            const totalCatSales = categorySales.reduce((s, c) => s + c.sales, 0)
            const percent = totalCatSales > 0 ? (cat.sales / totalCatSales) * 100 : 0
            return (
              <div key={index} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', fontWeight: '500' }}>
                  <span style={{ color: 'var(--color-on-surface)', fontWeight: '600' }}>{cat.category}</span>
                  <span style={{ color: 'var(--color-primary)', fontWeight: 'bold' }}>{formatCurrency(cat.sales)}</span>
                </div>
                <div style={{
                  width: '100%',
                  height: '8px',
                  backgroundColor: 'var(--color-surface-container-high)',
                  borderRadius: 'var(--radius-full)',
                  overflow: 'hidden'
                }}>
                  <div style={{
                    width: `${percent}%`,
                    height: '100%',
                    backgroundColor: 'var(--color-primary)',
                    borderRadius: 'var(--radius-full)',
                    transition: 'width 0.8s cubic-bezier(0.4, 0, 0.2, 1)'
                  }}></div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--color-on-surface-variant)' }}>
                  <span>تم بيع {cat.quantity} قطعة</span>
                  <span>نسبة المساهمة {percent.toFixed(1)}%</span>
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}

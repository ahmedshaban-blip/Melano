import { formatCurrency } from '../../../../services/productService.js'

export function AnalyticsChartSection({
  chartMode,
  setChartMode,
  isLoading,
  trends,
  areaPath,
  linePath,
  chartPoints,
  hoveredPointIndex,
  setHoveredPointIndex,
  categorySales,
}) {
  return (
    <section className="dashboard-details-grid" style={{ marginBottom: '24px' }}>
      {/* Trend Area/Line Chart */}
      <div className="revenue-chart-card-wrapper" style={{ minHeight: '380px', display: 'flex', flexDirection: 'column' }}>
        <div className="chart-header">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <h4>تحليلات النمو والاتجاه</h4>
            <p style={{ fontSize: '11px', color: 'var(--color-on-surface-variant)', margin: 0 }}>مقارنة تطور المبيعات والطلبات خلال الفترة المحددة</p>
          </div>
          <div style={{
            display: 'flex',
            backgroundColor: 'var(--color-surface-container-high)',
            padding: '4px',
            borderRadius: 'var(--radius-lg)'
          }}>
            <button
              onClick={() => setChartMode('sales')}
              style={{
                padding: '6px 16px',
                background: chartMode === 'sales' ? 'var(--color-surface-container-lowest)' : 'transparent',
                color: chartMode === 'sales' ? 'var(--color-primary)' : 'var(--color-on-surface-variant)',
                border: 'none',
                borderRadius: 'var(--radius-md)',
                cursor: 'pointer',
                fontWeight: chartMode === 'sales' ? 'bold' : 'normal',
                fontSize: '12px',
                transition: 'all 0.15s ease'
              }}
            >
              الإيرادات (ج.م.)
            </button>
            <button
              onClick={() => setChartMode('orders')}
              style={{
                padding: '6px 16px',
                background: chartMode === 'orders' ? 'var(--color-surface-container-lowest)' : 'transparent',
                color: chartMode === 'orders' ? 'var(--color-primary)' : 'var(--color-on-surface-variant)',
                border: 'none',
                borderRadius: 'var(--radius-md)',
                cursor: 'pointer',
                fontWeight: chartMode === 'orders' ? 'bold' : 'normal',
                fontSize: '12px',
                transition: 'all 0.15s ease'
              }}
            >
              الطلبات (عدد)
            </button>
          </div>
        </div>

        <div style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', position: 'relative' }}>
          {isLoading ? (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '220px', color: 'var(--color-on-surface-variant)' }}>
              جاري حساب الاتجاهات...
            </div>
          ) : trends.length === 0 ? (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '220px', color: 'var(--color-on-surface-variant)' }}>
              لا توجد بيانات متاحة لعرض الرسم البياني.
            </div>
          ) : (
            <div className="chart-canvas" style={{ height: '220px', borderBottom: '1px solid rgba(208, 197, 175, 0.25)', position: 'relative' }}>
              <svg preserveAspectRatio="none" viewBox="0 0 1000 220" style={{ width: '100%', height: '100%' }}>
                <defs>
                  <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--color-primary)" stopOpacity="0.25" />
                    <stop offset="100%" stopColor="var(--color-primary)" stopOpacity="0.00" />
                  </linearGradient>
                </defs>

                {[0, 0.25, 0.5, 0.75, 1].map((r, i) => {
                  const y = 30 + r * 140
                  return (
                    <line
                      key={i}
                      x1="40"
                      y1={y}
                      x2="960"
                      y2={y}
                      stroke="rgba(208, 197, 175, 0.12)"
                      strokeWidth="1"
                    />
                  )
                })}

                {areaPath && (
                  <path d={areaPath} fill="url(#chartGradient)" />
                )}

                {linePath && (
                  <path d={linePath} fill="none" stroke="var(--color-primary)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                )}

                {hoveredPointIndex !== null && chartPoints[hoveredPointIndex] && (
                  <line
                    x1={chartPoints[hoveredPointIndex].x}
                    y1="30"
                    x2={chartPoints[hoveredPointIndex].x}
                    y2="200"
                    stroke="rgba(var(--color-primary-rgb), 0.3)"
                    strokeDasharray="4 4"
                    strokeWidth="1.5"
                  />
                )}

                {chartPoints.map((p, idx) => (
                  <g key={idx}>
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={hoveredPointIndex === idx ? 7 : 4}
                      fill={hoveredPointIndex === idx ? "var(--color-primary-container)" : "var(--color-primary)"}
                      stroke="var(--color-primary)"
                      strokeWidth={hoveredPointIndex === idx ? 3 : 1.5}
                      style={{ cursor: 'pointer', transition: 'r 0.15s ease' }}
                      onMouseEnter={() => setHoveredPointIndex(idx)}
                      onMouseLeave={() => setHoveredPointIndex(null)}
                    />
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r="20"
                      fill="transparent"
                      style={{ cursor: 'pointer' }}
                      onMouseEnter={() => setHoveredPointIndex(idx)}
                      onMouseLeave={() => setHoveredPointIndex(null)}
                    />
                  </g>
                ))}
              </svg>

              <div style={{
                position: 'absolute',
                bottom: '4px',
                left: 0,
                width: '100%',
                display: 'flex',
                justifyContent: 'space-between',
                paddingInline: '40px',
                boxSizing: 'border-box',
                fontSize: '10px',
                color: 'rgba(77, 70, 53, 0.65)',
                fontWeight: '600'
              }}>
                {trends.length > 0 && (
                  <>
                    <span>{trends[0].dateLabel}</span>
                    {trends.length > 2 && <span>{trends[Math.floor(trends.length / 2)].dateLabel}</span>}
                    <span>{trends[trends.length - 1].dateLabel}</span>
                  </>
                )}
              </div>

              {hoveredPointIndex !== null && chartPoints[hoveredPointIndex] && (
                <div style={{
                  position: 'absolute',
                  top: chartPoints[hoveredPointIndex].y - 65,
                  left: `${(chartPoints[hoveredPointIndex].x / 1000) * 100}%`,
                  transform: 'translateX(-50%)',
                  backgroundColor: 'var(--admin-color-inverse-surface)',
                  color: 'var(--admin-color-inverse-on-surface)',
                  padding: '6px 12px',
                  borderRadius: 'var(--radius-md)',
                  boxShadow: '0 4px 10px rgba(0,0,0,0.2)',
                  fontSize: '11px',
                  pointerEvents: 'none',
                  zIndex: 10,
                  whiteSpace: 'nowrap',
                  border: '1px solid rgba(255, 255, 255, 0.1)'
                }}>
                  <div style={{ fontWeight: 'bold', marginBottom: '2px', color: 'var(--admin-color-primary-fixed)' }}>
                    {chartPoints[hoveredPointIndex].label}
                  </div>
                  <div>
                    {chartMode === 'sales'
                      ? `${formatCurrency(chartPoints[hoveredPointIndex].value)}`
                      : `${chartPoints[hoveredPointIndex].value} طلبات`
                    }
                  </div>
                </div>
              )}
            </div>
          )}

          <div style={{
            display: 'flex',
            gap: '20px',
            padding: '12px 12px 0 12px',
            fontSize: '12px',
            color: 'var(--color-on-surface-variant)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: 'var(--color-primary)', display: 'inline-block' }}></span>
              <span>{chartMode === 'sales' ? 'إجمالي المبيعات بالفترة' : 'إجمالي عدد الطلبات'}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ width: '10px', height: '1px', borderTop: '1px dashed rgba(208,197,175,0.8)', display: 'inline-block' }}></span>
              <span>متوسط خط الإرشاد</span>
            </div>
          </div>
        </div>
      </div>

      {/* Category Sales Breakdown */}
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
    </section>
  )
}

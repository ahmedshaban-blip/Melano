import { useEffect, useState } from 'react'
import { AdminLayout } from '../../components/layout/AdminLayout.jsx'
import { fetchAnalyticsOverview } from '../../services/analyticsService.js'
import { formatCurrency } from '../../services/productService.js'

function formatArabicDate(dateStr) {
  if (!dateStr) return ''
  try {
    return new Intl.DateTimeFormat('ar-EG', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(new Date(dateStr))
  } catch {
    return dateStr
  }
}

export default function AnalyticsPage() {
  const [timePeriod, setTimePeriod] = useState('30-days') // default to 30 days
  const [customStart, setCustomStart] = useState('')
  const [customEnd, setCustomEnd] = useState('')
  const [appliedCustomStart, setAppliedCustomStart] = useState(null)
  const [appliedCustomEnd, setAppliedCustomEnd] = useState(null)
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false)
  
  const [chartMode, setChartMode] = useState('sales') // 'sales' or 'orders'
  const [hoveredPointIndex, setHoveredPointIndex] = useState(null)

  const [isLoading, setIsLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')
  const [data, setData] = useState({
    metrics: { totalSales: 0, totalOrders: 0, averageOrderValue: 0, wishlistAdditions: 0, loyaltySignups: 0 },
    salesTrends: [],
    categorySales: [],
    orderStatusDistribution: [],
    topProducts: [],
    topCustomers: [],
    wishlistInsights: [],
    brandSales: []
  })

  useEffect(() => {
    let isMounted = true
    
    // Defer state updates to avoid synchronous cascading renders warning in effect
    const timer = setTimeout(() => {
      if (isMounted) {
        setIsLoading(true)
        setErrorMsg('')
      }
    }, 0)

    async function loadData() {
      try {
        const result = await fetchAnalyticsOverview(timePeriod, appliedCustomStart, appliedCustomEnd)
        if (isMounted) {
          setData(result)
        }
      } catch (err) {
        console.error('Error loading analytics:', err)
        if (isMounted) {
          setErrorMsg(err.message || 'حدث خطأ أثناء تحميل تحليلات قاعدة البيانات.')
        }
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }

    loadData()

    return () => {
      isMounted = false
      clearTimeout(timer)
    }
  }, [timePeriod, appliedCustomStart, appliedCustomEnd])

  const getPeriodLabel = () => {
    if (timePeriod === 'all') return 'جميع الأوقات'
    if (timePeriod === '7-days') return 'آخر 7 أيام'
    if (timePeriod === '30-days') return 'آخر 30 يوماً'
    if (timePeriod === 'year') return 'السنة الحالية'
    if (timePeriod === 'custom' && appliedCustomStart) {
      if (appliedCustomEnd) {
        return `${formatArabicDate(appliedCustomStart)} - ${formatArabicDate(appliedCustomEnd)}`
      }
      return `منذ ${formatArabicDate(appliedCustomStart)}`
    }
    return 'تحديد الفترة'
  }

  // Calculate SVG line points
  const trends = data.salesTrends || []
  const maxVal = trends.length > 0 ? Math.max(...trends.map(t => chartMode === 'sales' ? t.sales : t.orders), 1) : 1
  
  const chartPoints = trends.map((t, idx) => {
    const x = trends.length > 1 ? (idx / (trends.length - 1)) * 880 + 60 : 500
    const value = chartMode === 'sales' ? t.sales : t.orders
    // Leave 30px top margin and 50px bottom margin inside a 240px tall SVG canvas
    const y = 200 - (value / maxVal) * 150
    return { x, y, label: t.dateLabel, value }
  })

  // Create path strings
  let linePath = ''
  let areaPath = ''
  if (chartPoints.length > 0) {
    linePath = chartPoints.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')
    areaPath = `${linePath} L ${chartPoints[chartPoints.length - 1].x} 200 L ${chartPoints[0].x} 200 Z`
  }

  return (
    <AdminLayout title="تحليلات الأداء المتقدمة">
      {/* Header filter actions */}
      <header className="dashboard-header" style={{ marginTop: '-12px' }}>
        <div>
          <p className="font-body-md text-on-surface-variant">تقارير المبيعات، الفئات، تفضيلات العملاء وتحليلات المنتجات.</p>
        </div>
        <div className="header-actions" style={{ position: 'relative' }}>
          <button 
            className="date-badge" 
            onClick={() => setIsDatePickerOpen(!isDatePickerOpen)}
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '8px', 
              cursor: 'pointer',
              background: 'var(--color-surface-container-low)',
              border: '1px solid rgba(208, 197, 175, 0.3)',
              padding: '8px 16px',
              borderRadius: 'var(--radius-lg)',
              color: 'var(--color-on-surface)',
              fontFamily: 'inherit',
              fontSize: 'inherit',
              fontWeight: '500'
            }}
          >
            <span className="material-symbols-outlined text-[20px]">calendar_today</span>
            <span>{getPeriodLabel()}</span>
            <span className="material-symbols-outlined text-[16px]" style={{ marginRight: '4px' }}>
              expand_more
            </span>
          </button>

          {isDatePickerOpen && (
            <>
              <div 
                style={{ position: 'fixed', inset: 0, zIndex: 998, background: 'transparent' }}
                onClick={() => setIsDatePickerOpen(false)}
              />
              
              <div 
                style={{
                  position: 'absolute',
                  top: '100%',
                  left: 0,
                  marginTop: '8px',
                  backgroundColor: 'var(--color-surface-container-lowest)',
                  border: '1px solid rgba(208, 197, 175, 0.25)',
                  borderRadius: 'var(--radius-xl)',
                  boxShadow: 'var(--admin-shadow-luxury)',
                  padding: '20px',
                  zIndex: 999,
                  minWidth: '320px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '16px'
                }}
              >
                <h4 style={{ margin: 0, fontSize: '14px', fontWeight: 'bold', color: 'var(--color-on-surface)' }}>تصفية حسب التاريخ</h4>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  {[
                    { key: 'all', label: 'جميع الأوقات' },
                    { key: '7-days', label: 'آخر 7 أيام' },
                    { key: '30-days', label: 'آخر 30 يوماً' },
                    { key: 'year', label: 'السنة الحالية' }
                  ].map(p => (
                    <button 
                      key={p.key}
                      onClick={() => { setTimePeriod(p.key); setAppliedCustomStart(null); setAppliedCustomEnd(null); setIsDatePickerOpen(false); }}
                      style={{
                        padding: '8px 12px',
                        background: timePeriod === p.key ? 'var(--color-primary-container)' : 'transparent',
                        color: timePeriod === p.key ? 'var(--color-on-primary-container)' : 'var(--color-on-surface-variant)',
                        border: '1px solid rgba(208, 197, 175, 0.2)',
                        borderRadius: 'var(--radius-md)',
                        cursor: 'pointer',
                        fontSize: '12px',
                        fontWeight: timePeriod === p.key ? '600' : 'normal'
                      }}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>

                <div style={{ borderTop: '1px solid rgba(208, 197, 175, 0.15)', paddingTop: '16px' }}>
                  <p style={{ margin: '0 0 8px 0', fontSize: '12px', fontWeight: 'bold', color: 'var(--color-on-surface-variant)' }}>أو اختر فترة مخصصة:</p>
                  <div style={{ display: 'flex', gap: '8px', flexDirection: 'column' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: '12px' }}>من:</span>
                      <input 
                        type="date" 
                        value={customStart}
                        onChange={(e) => setCustomStart(e.target.value)}
                        style={{
                          padding: '6px 12px',
                          border: '1px solid var(--color-outline-variant)',
                          borderRadius: 'var(--radius-md)',
                          fontSize: '12px',
                          fontFamily: 'inherit',
                          background: 'var(--color-surface-container-lowest)',
                          color: 'var(--color-on-surface)'
                        }}
                      />
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: '12px' }}>إلى:</span>
                      <input 
                        type="date" 
                        value={customEnd}
                        onChange={(e) => setCustomEnd(e.target.value)}
                        style={{
                          padding: '6px 12px',
                          border: '1px solid var(--color-outline-variant)',
                          borderRadius: 'var(--radius-md)',
                          fontSize: '12px',
                          fontFamily: 'inherit',
                          background: 'var(--color-surface-container-lowest)',
                          color: 'var(--color-on-surface)'
                        }}
                      />
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                  <button 
                    onClick={() => {
                      if (!customStart) {
                        alert('يرجى تحديد تاريخ البدء للفترة المخصصة.')
                        return
                      }
                      setTimePeriod('custom')
                      setAppliedCustomStart(customStart)
                      setAppliedCustomEnd(customEnd)
                      setIsDatePickerOpen(false)
                    }}
                    style={{
                      flex: 1,
                      padding: '8px 16px',
                      background: 'var(--color-primary)',
                      color: 'var(--color-on-primary)',
                      border: 'none',
                      borderRadius: 'var(--radius-md)',
                      cursor: 'pointer',
                      fontSize: '12px',
                      fontWeight: 'bold'
                    }}
                  >
                    تطبيق مخصص
                  </button>
                  <button 
                    onClick={() => {
                      setCustomStart('')
                      setCustomEnd('')
                      setAppliedCustomStart(null)
                      setAppliedCustomEnd(null)
                      setTimePeriod('30-days')
                      setIsDatePickerOpen(false)
                    }}
                    style={{
                      padding: '8px 12px',
                      background: 'transparent',
                      color: 'var(--color-on-surface-variant)',
                      border: '1px solid var(--color-outline-variant)',
                      borderRadius: 'var(--radius-md)',
                      cursor: 'pointer',
                      fontSize: '12px'
                    }}
                  >
                    إعادة تعيين
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </header>

      {errorMsg && (
        <div className="luxury-dashboard-card" style={{ marginBottom: '24px', color: 'var(--color-error)', padding: '16px' }}>
          {errorMsg}
        </div>
      )}

      {/* 4 Summary Stat Cards */}
      <section className="metrics-grid-container">
        <article className="luxury-dashboard-card">
          <div className="card-top">
            <div className="icon-wrapper sales-icon">
              <span className="material-symbols-outlined">payments</span>
            </div>
            <span className="trend-indicator highlight-badge">الإيرادات</span>
          </div>
          <p className="card-title">إجمالي المبيعات</p>
          <h3 className="card-value">{isLoading ? '...' : formatCurrency(data.metrics.totalSales)}</h3>
          <p className="card-footer-text">قيمة الطلبات بعد الخصومات</p>
        </article>

        <article className="luxury-dashboard-card">
          <div className="card-top">
            <div className="icon-wrapper orders-icon">
              <span className="material-symbols-outlined">shopping_cart</span>
            </div>
            <span className="trend-indicator highlight-badge" style={{ backgroundColor: 'var(--color-secondary-container)', color: 'var(--color-on-secondary-container)' }}>المبيعات</span>
          </div>
          <p className="card-title">إجمالي الطلبات</p>
          <h3 className="card-value">{isLoading ? '...' : data.metrics.totalOrders.toLocaleString()}</h3>
          <p className="card-footer-text">عدد العمليات الشرائية الناجحة</p>
        </article>

        <article className="luxury-dashboard-card">
          <div className="card-top">
            <div className="icon-wrapper best-icon">
              <span className="material-symbols-outlined">calculate</span>
            </div>
            <span className="trend-indicator highlight-badge">الكفاءة</span>
          </div>
          <p className="card-title">متوسط قيمة الطلب (AOV)</p>
          <h3 className="card-value">{isLoading ? '...' : formatCurrency(data.metrics.averageOrderValue)}</h3>
          <p className="card-footer-text">معدل سلة المشتريات للعملية</p>
        </article>

        <article className="luxury-dashboard-card">
          <div className="card-top">
            <div className="icon-wrapper customers-icon">
              <span className="material-symbols-outlined">favorite</span>
            </div>
            <span className="trend-indicator highlight-badge" style={{ backgroundColor: 'var(--admin-color-tertiary-container)', color: 'var(--admin-color-on-tertiary-container)' }}>الاهتمام</span>
          </div>
          <p className="card-title">إضافات المفضلة</p>
          <h3 className="card-value">{isLoading ? '...' : data.metrics.wishlistAdditions.toLocaleString()}</h3>
          <p className="card-footer-text">عدد مرات الحفظ في المفضلة</p>
        </article>
      </section>

      {/* Main Analytics charts area */}
      <section className="dashboard-details-grid" style={{ marginBottom: '24px' }}>
        {/* Trend Area/Line Chart */}
        <div className="revenue-chart-card-wrapper" style={{ minHeight: '380px', display: 'flex', flexDirection: 'column' }}>
          <div className="chart-header">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <h4>تحليلات النمو والاتجاه</h4>
              <p style={{ fontSize: '11px', color: 'var(--color-on-surface-variant)', margin: 0 }}>مقارنة تطور المبيعات والطلبات خلال الفترة المحددة</p>
            </div>
            {/* Chart Sub-tabs */}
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
                      <stop offset="0%" stopColor="#d4af37" stopOpacity="0.25" />
                      <stop offset="100%" stopColor="#d4af37" stopOpacity="0.00" />
                    </linearGradient>
                  </defs>
                  
                  {/* Grid Lines */}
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

                  {/* Area path */}
                  {areaPath && (
                    <path d={areaPath} fill="url(#chartGradient)" />
                  )}

                  {/* Line path */}
                  {linePath && (
                    <path d={linePath} fill="none" stroke="#d4af37" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                  )}

                  {/* Intersecting vertical hover line */}
                  {hoveredPointIndex !== null && chartPoints[hoveredPointIndex] && (
                    <line 
                      x1={chartPoints[hoveredPointIndex].x} 
                      y1="30" 
                      x2={chartPoints[hoveredPointIndex].x} 
                      y2="200" 
                      stroke="rgba(115, 92, 0, 0.3)" 
                      strokeDasharray="4 4" 
                      strokeWidth="1.5" 
                    />
                  )}

                  {/* Interaction circles */}
                  {chartPoints.map((p, idx) => (
                    <g key={idx}>
                      <circle 
                        cx={p.x} 
                        cy={p.y} 
                        r={hoveredPointIndex === idx ? 7 : 4} 
                        fill={hoveredPointIndex === idx ? "#ffe088" : "#d4af37"} 
                        stroke="#735c00" 
                        strokeWidth={hoveredPointIndex === idx ? 3 : 1.5}
                        style={{ cursor: 'pointer', transition: 'r 0.15s ease' }}
                        onMouseEnter={() => setHoveredPointIndex(idx)}
                        onMouseLeave={() => setHoveredPointIndex(null)}
                      />
                      {/* Bigger invisible circle for easier hovering */}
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

                {/* Date labels on horizontal axis */}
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

                {/* Floating Interactive Tooltip */}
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
            
            {/* Chart Legend */}
            <div style={{
              display: 'flex',
              gap: '20px',
              padding: '12px 12px 0 12px',
              fontSize: '12px',
              color: 'var(--color-on-surface-variant)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#d4af37', display: 'inline-block' }}></span>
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
            ) : data.categorySales.length === 0 ? (
              <div style={{ textAlign: 'center', color: 'var(--color-on-surface-variant)' }}>لا توجد مبيعات فئات مسجلة.</div>
            ) : (
              data.categorySales.map((cat, index) => {
                const totalCatSales = data.categorySales.reduce((s, c) => s + c.sales, 0)
                const percent = totalCatSales > 0 ? (cat.sales / totalCatSales) * 100 : 0
                return (
                  <div key={index} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', fontWeight: '500' }}>
                      <span style={{ color: 'var(--color-on-surface)', fontWeight: '600' }}>{cat.category}</span>
                      <span style={{ color: 'var(--color-primary)', fontWeight: 'bold' }}>{formatCurrency(cat.sales)}</span>
                    </div>
                    {/* Visual Meter Bar */}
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

      {/* Row 2: Distribution panels (Order status + Customer loyalty tiers) */}
      <section className="dashboard-details-grid" style={{ gridTemplateColumns: '1fr 1fr', marginBottom: '24px' }}>
        {/* Order Status Card */}
        <div className="revenue-chart-card-wrapper" style={{ padding: '24px' }}>
          <h4>حالة الطلبات الفترية</h4>
          <p style={{ fontSize: '11px', color: 'var(--color-on-surface-variant)', marginTop: '-8px', marginBottom: '20px' }}>
            توزيع الطلبات المنشأة بناءً على حالة المعالجة الحالية
          </p>

          {isLoading ? (
            <div style={{ textAlign: 'center', padding: '20px' }}>تحميل الحالات...</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {data.orderStatusDistribution.map((status, idx) => (
                <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span style={{
                    width: '12px',
                    height: '12px',
                    borderRadius: '50%',
                    backgroundColor: status.color,
                    flexShrink: 0
                  }}></span>
                  <span style={{ fontSize: '13px', width: '90px', fontWeight: '500' }}>{status.label}</span>
                  {/* Progress bar container */}
                  <div style={{
                    flexGrow: 1,
                    height: '6px',
                    backgroundColor: 'var(--color-surface-container-high)',
                    borderRadius: 'var(--radius-full)',
                    overflow: 'hidden'
                  }}>
                    <div style={{
                      width: `${status.percentage}%`,
                      height: '100%',
                      backgroundColor: status.color,
                      borderRadius: 'var(--radius-full)'
                    }}></div>
                  </div>
                  <span style={{ fontSize: '12px', fontWeight: 'bold', width: '60px', textAlign: 'left' }}>
                    {status.count} ({status.percentage.toFixed(0)}%)
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Brand Sales Distribution */}
        <div className="revenue-chart-card-wrapper" style={{ padding: '24px' }}>
          <h4>مبيعات العلامات التجارية</h4>
          <p style={{ fontSize: '11px', color: 'var(--color-on-surface-variant)', marginTop: '-8px', marginBottom: '20px' }}>
            توزيع الإيرادات ونسب المساهمة حسب البراند أو الماركة بالفترة
          </p>

          {isLoading ? (
            <div style={{ textAlign: 'center', padding: '20px' }}>تحميل مبيعات البراندات...</div>
          ) : data.brandSales.length === 0 ? (
            <div style={{ textAlign: 'center', color: 'var(--color-on-surface-variant)', padding: '20px' }}>لا توجد مبيعات للعلامات التجارية بعد.</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {data.brandSales.map((brandObj, idx) => (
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
                  {/* Progress bar container */}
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
      </section>

      {/* Row 3: Product sales, Top Customers & Wishlist Intent */}
      <section className="dashboard-details-grid" style={{ gridTemplateColumns: '1fr', gap: '24px', marginBottom: '24px' }}>
        
        {/* Table 1: Top Products */}
        <div className="table-controls-wrapper">
          <div className="controls-bar" style={{ padding: '20px 24px' }}>
            <div>
              <h4 style={{ margin: 0, fontSize: '16px', fontWeight: 'bold', color: 'var(--color-on-surface)' }}>المنتجات الأكثر مبيعاً وتحقيقاً للإيرادات</h4>
              <p style={{ margin: '4px 0 0 0', fontSize: '11px', color: 'var(--color-on-surface-variant)' }}>المنتجات الخمسة الأعلى أداءً الشرائي في الفترة المحددة</p>
            </div>
          </div>
          <div className="table-responsive">
            <table className="admin-data-table">
              <thead>
                <tr>
                  <th>صورة المنتج</th>
                  <th>الاسم</th>
                  <th>SKU</th>
                  <th>الفئة</th>
                  <th>الوحدات المباعة</th>
                  <th>إجمالي المبيعات</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', padding: '24px', color: 'var(--color-on-surface-variant)' }}>جاري جمع المنتجات...</td>
                  </tr>
                ) : data.topProducts.length === 0 ? (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', padding: '24px', color: 'var(--color-on-surface-variant)' }}>لا توجد مبيعات منتجات بعد.</td>
                  </tr>
                ) : (
                  data.topProducts.map((prod, idx) => (
                    <tr key={idx}>
                      <td style={{ padding: '12px 24px' }}>
                        <div style={{ width: '42px', height: '50px', backgroundColor: 'var(--color-surface-container)', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
                          {prod.imageUrl ? (
                            <img src={prod.imageUrl} alt={prod.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          ) : (
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', fontSize: '10px', color: 'var(--color-outline)' }}>مخفي</div>
                          )}
                        </div>
                      </td>
                      <td style={{ fontWeight: '600' }}>{prod.title}</td>
                      <td><code style={{ fontSize: '11px', color: 'var(--color-outline)' }}>{prod.sku}</code></td>
                      <td>
                        <span style={{ padding: '4px 8px', borderRadius: 'var(--radius-sm)', fontSize: '11px', backgroundColor: 'var(--color-secondary-container)', color: 'var(--color-on-secondary-container)' }}>
                          {prod.category}
                        </span>
                      </td>
                      <td style={{ fontWeight: 'bold' }}>{prod.quantity} قطعة</td>
                      <td style={{ color: 'var(--color-primary)', fontWeight: 'bold' }}>{formatCurrency(prod.revenue)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Table 2: Wishlist insights */}
        <div className="table-controls-wrapper">
          <div className="controls-bar" style={{ padding: '20px 24px' }}>
            <div>
              <h4 style={{ margin: 0, fontSize: '16px', fontWeight: 'bold', color: 'var(--color-on-surface)' }}>مؤشرات الاهتمام والمفضلة (Wishlist Insights)</h4>
              <p style={{ margin: '4px 0 0 0', fontSize: '11px', color: 'var(--color-on-surface-variant)' }}>المنتجات الأكثر إضافة إلى المفضلة من العملاء – تساعد في قياس الاهتمام المستقبلي وإمداد المخازن</p>
            </div>
            <span className="material-symbols-outlined text-[20px]" style={{ color: 'var(--color-primary)' }}>insights</span>
          </div>
          <div className="table-responsive">
            <table className="admin-data-table">
              <thead>
                <tr>
                  <th>صورة المنتج</th>
                  <th>المنتج</th>
                  <th>SKU</th>
                  <th>الفئة</th>
                  <th>سعر القطعة</th>
                  <th>مرات الإضافة للمفضلة</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', padding: '24px', color: 'var(--color-on-surface-variant)' }}>جاري تحليل المفضلة...</td>
                  </tr>
                ) : data.wishlistInsights.length === 0 ? (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', padding: '24px', color: 'var(--color-on-surface-variant)' }}>لا توجد منتجات مضافة في المفضلة.</td>
                  </tr>
                ) : (
                  data.wishlistInsights.map((item, idx) => (
                    <tr key={idx}>
                      <td style={{ padding: '12px 24px' }}>
                        <div style={{ width: '42px', height: '50px', backgroundColor: 'var(--color-surface-container)', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
                          {item.imageUrl ? (
                            <img src={item.imageUrl} alt={item.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          ) : (
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', fontSize: '10px', color: 'var(--color-outline)' }}>مخفي</div>
                          )}
                        </div>
                      </td>
                      <td style={{ fontWeight: '600' }}>{item.title}</td>
                      <td><code style={{ fontSize: '11px', color: 'var(--color-outline)' }}>{item.sku}</code></td>
                      <td>
                        <span style={{ padding: '4px 8px', borderRadius: 'var(--radius-sm)', fontSize: '11px', backgroundColor: 'var(--color-surface-variant)', color: 'var(--color-on-surface-variant)' }}>
                          {item.category}
                        </span>
                      </td>
                      <td style={{ fontWeight: '600' }}>{formatCurrency(item.price)}</td>
                      <td style={{ fontWeight: 'bold', color: '#c2185b' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <span className="material-symbols-outlined text-[16px]">favorite</span>
                          {item.wishlistCount} مرة
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Table 3: Top Customers */}
        <div className="table-controls-wrapper">
          <div className="controls-bar" style={{ padding: '20px 24px' }}>
            <div>
              <h4 style={{ margin: 0, fontSize: '16px', fontWeight: 'bold', color: 'var(--color-on-surface)' }}>قائمة كبار العملاء إنفاقاً (Top Buyers)</h4>
              <p style={{ margin: '4px 0 0 0', fontSize: '11px', color: 'var(--color-on-surface-variant)' }}>العملاء الخمسة الأكثر نشاطاً وإنفاقاً مالياً بالفترة</p>
            </div>
            <span className="material-symbols-outlined text-[20px]" style={{ color: 'var(--color-secondary)' }}>group</span>
          </div>
          <div className="table-responsive">
            <table className="admin-data-table">
              <thead>
                <tr>
                  <th>اسم العميل</th>
                  <th>البريد الإلكتروني</th>
                  <th>الهاتف</th>
                  <th>فئة الولاء</th>
                  <th>عدد الطلبات</th>
                  <th>إجمالي الإنفاق</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', padding: '24px', color: 'var(--color-on-surface-variant)' }}>جاري استخراج العملاء...</td>
                  </tr>
                ) : data.topCustomers.length === 0 ? (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', padding: '24px', color: 'var(--color-on-surface-variant)' }}>لا توجد طلبات مسجلة للعملاء بعد.</td>
                  </tr>
                ) : (
                  data.topCustomers.map((cust, idx) => (
                    <tr key={idx}>
                      <td style={{ fontWeight: '600' }}>{cust.name}</td>
                      <td>{cust.email}</td>
                      <td><span dir="ltr">{cust.phone}</span></td>
                      <td>
                        <span style={{
                          padding: '4px 8px',
                          borderRadius: 'var(--radius-sm)',
                          fontSize: '11px',
                          fontWeight: 'bold',
                          backgroundColor: 
                            cust.loyaltyTier === 'ذهبي' || cust.loyaltyTier === 'Gold' ? 'rgba(212, 175, 55, 0.15)' :
                            cust.loyaltyTier === 'بلاتيني' || cust.loyaltyTier === 'Platinum' ? 'rgba(229, 228, 226, 0.3)' :
                            cust.loyaltyTier === 'فضي' || cust.loyaltyTier === 'Silver' ? 'rgba(192, 192, 192, 0.2)' : 'rgba(205, 127, 50, 0.15)',
                          color:
                            cust.loyaltyTier === 'ذهبي' || cust.loyaltyTier === 'Gold' ? '#735c00' :
                            cust.loyaltyTier === 'بلاتيني' || cust.loyaltyTier === 'Platinum' ? '#4d4635' :
                            cust.loyaltyTier === 'فضي' || cust.loyaltyTier === 'Silver' ? '#524438' : '#7f7663'
                        }}>
                          {cust.loyaltyTier}
                        </span>
                      </td>
                      <td style={{ fontWeight: 'bold' }}>{cust.ordersCount} طلبات</td>
                      <td style={{ color: 'var(--color-primary)', fontWeight: 'bold' }}>{formatCurrency(cust.totalSpent)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
        
      </section>

      {/* Footer Info */}
      <footer className="admin-footer-copyright">
        <p>© 2024 ميلانو لمستحضرات التجميل الفاخرة. جميع الحقوق محفوظة.</p>
        <div className="footer-links">
          <a href="#" onClick={(e) => { e.preventDefault(); alert('تحليلات أمنة ومحمية'); }}>سياسة البيانات الإدارية</a>
          <a href="#" onClick={(e) => { e.preventDefault(); alert('بوابة الدعم الفني'); }}>دعم المشرفين</a>
        </div>
      </footer>
    </AdminLayout>
  )
}

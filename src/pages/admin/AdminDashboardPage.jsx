import { Link } from 'react-router-dom'
import { AdminLayout } from '../../components/layout/AdminLayout.jsx'
import { useEffect, useState } from 'react'
import { dashboardOverview, trendLabel } from '../../services/dashboardService.js'
import { formatCurrency } from '../../services/productService.js'
import { supabase } from '../../lib/supabaseClient.js'

const defaultMetrics = {
  totalSales: 0,
  totalOrders: 0,
  totalCustomers: 0,
  pendingOrders: 0,
  activeProducts: 0,
  draftProducts: 0,
  lowStockProducts: 0,
  inventoryValue: 0,
  bestSellerName: 'لا يوجد',
  bestSellerFooter: 'لا توجد مبيعات بعد',
  trends: {
    sales: { value: 0, direction: 'flat', currentValue: 0, previousValue: 0 },
    orders: { value: 0, direction: 'flat', currentValue: 0, previousValue: 0 },
    customers: { value: 0, direction: 'flat', currentValue: 0, previousValue: 0 },
  },
}

function TrendIndicator({ trend }) {
  const icon = trend.direction === 'down' ? 'arrow_downward' : trend.direction === 'up' ? 'arrow_upward' : 'remove'
  const color = trend.direction === 'down' ? 'var(--color-error)' : undefined

  return (
    <span className="trend-indicator" style={color ? { color } : undefined}>
      {trendLabel(trend)} <span className="material-symbols-outlined text-[16px] mr-1">{icon}</span>
    </span>
  )
}

export default function AdminDashboardPage() {
  const [timePeriod, setTimePeriod] = useState('7-days')
  const [metrics, setMetrics] = useState(defaultMetrics)
  const [activityEvents, setActivityEvents] = useState([])
  const [spotlightProducts, setSpotlightProducts] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [dashboardError, setDashboardError] = useState('')
  const [shippingFeeInput, setShippingFeeInput] = useState('50')
  const [isSavingFee, setIsSavingFee] = useState(false)

  useEffect(() => {
    let isMounted = true

    async function loadDashboard() {
      try {
        const overview = await dashboardOverview()

        if (isMounted) {
          setMetrics(overview.metrics)
          setActivityEvents(overview.activities)
          setSpotlightProducts(overview.spotlightProducts)
        }

        const { data: shippingData } = await supabase
          .from('settings')
          .select('value')
          .eq('key', 'shipping_fee')
          .maybeSingle()

        if (isMounted && shippingData) {
          setShippingFeeInput(shippingData.value)
        }
      } catch (dashboardLoadError) {
        if (isMounted) {
          setDashboardError(dashboardLoadError.message || 'تعذر تحميل بيانات لوحة القيادة من Supabase.')
        }
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }

    loadDashboard()

    return () => {
      isMounted = false
    }
  }, [])

  const handleSaveShippingFee = async () => {
    setIsSavingFee(true)
    setDashboardError('')
    try {
      const { error } = await supabase
        .from('settings')
        .upsert({ key: 'shipping_fee', value: shippingFeeInput })

      if (error) throw error
      alert('تم حفظ تكلفة الشحن بنجاح.')
    } catch (err) {
      console.error(err)
      setDashboardError('تعذر حفظ تكلفة الشحن: ' + err.message)
    } finally {
      setIsSavingFee(false)
    }
  }

  const periodChanged = (e) => {
    setTimePeriod(e.target.value)
  }

  return (
    <AdminLayout>
      {/* Header section */}
      <header className="dashboard-header">
        <div>
          <h2>نظرة عامة</h2>
          <p className="font-body-md text-on-surface-variant">مقاييس الأداء لشركة ميلانو لمستحضرات التجميل الفاخرة.</p>
        </div>
        <div className="header-actions">
          <div className="date-badge">
            <span className="material-symbols-outlined text-[20px]">calendar_today</span>
            <span>أكتوبر 2023 - اليوم</span>
          </div>
          <button className="export-btn" onClick={() => alert('تم بدء تصدير البيانات بنجاح.')}>
            تصدير البيانات
          </button>
        </div>
      </header>

      {dashboardError ? (
        <div className="luxury-dashboard-card" style={{ marginBottom: '24px', color: 'var(--color-error)', padding: '16px' }}>
          {dashboardError}
        </div>
      ) : null}

      {/* Shipping Fee Management Panel */}
      <section className="luxury-dashboard-card" style={{ padding: '20px', marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h4 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.15rem', color: 'var(--color-primary)', margin: 0 }}>مصاريف الشحن الافتراضية</h4>
          <p style={{ fontSize: '0.85rem', color: 'var(--color-on-surface-variant)', margin: '4px 0 0 0' }}>تعديل تكلفة شحن الطلبات المطبقة في صفحة الدفع للعملاء.</p>
        </div>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <input
            type="number"
            value={shippingFeeInput}
            onChange={(e) => setShippingFeeInput(e.target.value)}
            style={{
              padding: '8px 12px',
              border: '1px solid var(--color-outline-variant)',
              borderRadius: 'var(--radius-md)',
              width: '100px',
              textAlign: 'center',
              fontWeight: 'bold',
              background: 'var(--color-surface-container-lowest)',
              color: 'var(--color-on-surface)'
            }}
          />
          <span style={{ fontSize: 'var(--font-size-body-md)' }}>ج.م.</span>
          <button
            onClick={handleSaveShippingFee}
            disabled={isSavingFee}
            className="export-btn"
            style={{ minHeight: 'unset', padding: '8px 16px', margin: 0 }}
          >
            {isSavingFee ? 'جاري الحفظ...' : 'حفظ التعديل'}
          </button>
        </div>
      </section>

      <section className="metrics-grid-container">
        <article className="luxury-dashboard-card">
          <div className="card-top">
            <div className="icon-wrapper sales-icon">
              <span className="material-symbols-outlined">payments</span>
            </div>
            <TrendIndicator trend={metrics.trends.sales} />
          </div>
          <p className="card-title">إجمالي المبيعات</p>
          <h3 className="card-value">{isLoading ? '...' : formatCurrency(metrics.totalSales)}</h3>
          <p className="card-footer-text">قيمة الطلبات المسجلة في Supabase</p>
        </article>

        <article className="luxury-dashboard-card">
          <div className="card-top">
            <div className="icon-wrapper orders-icon">
              <span className="material-symbols-outlined">shopping_bag</span>
            </div>
            <TrendIndicator trend={metrics.trends.orders} />
          </div>
          <p className="card-title">إجمالي الطلبات</p>
          <h3 className="card-value">{isLoading ? '...' : metrics.totalOrders.toLocaleString()}</h3>
          <p className="card-footer-text">قيد المعالجة: {metrics.pendingOrders} طلباً</p>
        </article>

        <article className="luxury-dashboard-card">
          <div className="card-top">
            <div className="icon-wrapper customers-icon">
              <span className="material-symbols-outlined">person_celebrate</span>
            </div>
            <TrendIndicator trend={metrics.trends.customers} />
          </div>
          <p className="card-title">إجمالي العملاء</p>
          <h3 className="card-value">{isLoading ? '...' : metrics.totalCustomers.toLocaleString()}</h3>
          <p className="card-footer-text">عملاء مسجلون في Supabase</p>
        </article>

        <article className="luxury-dashboard-card">
          <div className="card-top">
            <div className="icon-wrapper best-icon">
              <span className="material-symbols-outlined">auto_awesome</span>
            </div>
            <span className="trend-indicator highlight-badge">الأكثر رواجاً</span>
          </div>
          <p className="card-title">الأكثر مبيعاً</p>
          <h3 className="card-value">{isLoading ? '...' : metrics.bestSellerName}</h3>
          <p className="card-footer-text">{metrics.bestSellerFooter}</p>
        </article>
      </section>

      <section className="metrics-grid-container">
        <article className="luxury-dashboard-card" style={{ padding: '20px' }}>
          <p className="card-title">المنتجات النشطة</p>
          <h3 className="card-value">{isLoading ? '...' : metrics.activeProducts}</h3>
          <p className="card-footer-text">مسودات: {metrics.draftProducts}</p>
        </article>
        <article className="luxury-dashboard-card" style={{ padding: '20px' }}>
          <p className="card-title">مخزون منخفض</p>
          <h3 className="card-value" style={{ color: 'var(--color-error)' }}>{isLoading ? '...' : metrics.lowStockProducts}</h3>
          <p className="card-footer-text">منتجات بكمية 10 أو أقل</p>
        </article>
        <article className="luxury-dashboard-card" style={{ padding: '20px' }}>
          <p className="card-title">قيمة المخزون</p>
          <h3 className="card-value">{isLoading ? '...' : formatCurrency(metrics.inventoryValue)}</h3>
          <p className="card-footer-text">السعر × الكمية لكل المنتجات</p>
        </article>
      </section>

      {/* Charts and Feed Section */}
      <section className="dashboard-details-grid">
        {/* Sales Performance Chart */}
        <div className="revenue-chart-card-wrapper">
          <div className="chart-header">
            <h4>تحليل الإيرادات</h4>
            <select
              className="chart-select"
              value={timePeriod}
              onChange={periodChanged}
            >
              <option value="7-days">آخر 7 أيام</option>
              <option value="30-days">آخر 30 يوماً</option>
              <option value="year">السنة الحالية</option>
            </select>
          </div>
          <div className="chart-canvas">
            {/* SVG line graph */}
            <svg preserveAspectRatio="none" viewBox="0 0 1000 200">
              <path
                d="M0,180 Q100,160 200,170 T400,100 T600,120 T800,40 T1000,60 L1000,200 L0,200 Z"
                fill="rgba(212, 175, 55, 0.05)"
              />
              <path
                d="M0,180 Q100,160 200,170 T400,100 T600,120 T800,40 T1000,60"
                fill="none"
                stroke="#d4af37"
                strokeWidth="3"
              />
              <circle
                className="pulse-point"
                cx="800"
                cy="40"
                fill="#d4af37"
                r="6"
              />
            </svg>
            <div className="axis-labels">
              <span>الاثنين</span>
              <span>الثلاثاء</span>
              <span>الأربعاء</span>
              <span>الخميس</span>
              <span>الجمعة</span>
              <span>السبت</span>
              <span>الأحد</span>
            </div>
          </div>
          <div className="chart-legend">
            <div className="legend-item">
              <span className="dot" style={{ backgroundColor: 'var(--color-primary)' }}></span>
              <span>المبيعات عبر الإنترنت</span>
            </div>
            <div className="legend-item">
              <span className="dot" style={{ backgroundColor: 'var(--color-secondary)' }}></span>
              <span>شراكات التجزئة</span>
            </div>
          </div>
        </div>

        {/* Live Activity Feed */}
        <div className="live-activity-card-wrapper">
          <h4>النشاط المباشر</h4>
          <div className="timeline-feed">
            {activityEvents.length === 0 ? (
              <p className="text-on-surface-variant font-body-md">لا يوجد نشاط لعرضه حالياً.</p>
            ) : null}
            {activityEvents.map((event) => (
              <div className="timeline-item" key={event.id}>
                <div className="timeline-badge">
                  <span className={`badge-dot dot-${event.type}`}></span>
                  <span className="line"></span>
                </div>
                <div className="timeline-content">
                  <p className="item-title">{event.title}</p>
                  <p className="item-desc">{event.desc}</p>
                  <p className="item-time">{event.time}</p>
                </div>
              </div>
            ))}
          </div>
          <button className="view-all-btn" onClick={() => alert('تحميل المزيد من الإشعارات...')}>
            عرض جميع الإشعارات
          </button>
        </div>
      </section>

      {/* Featured Products spotlight */}
      <section className="inventory-spotlight-section">
        <div className="spotlight-header">
          <h4>تسليط الضوء على المخزون</h4>
          <Link to="/admin/inventory" className="spotlight-link">
            إدارة المجموعة
          </Link>
        </div>
        <div className="spotlight-cards-grid">
          {!dashboardError && spotlightProducts.length === 0 ? (
            <p className="text-on-surface-variant font-body-md">لا توجد منتجات نشطة لعرضها حالياً.</p>
          ) : null}
          {spotlightProducts.map((prod) => (
            <article className="luxury-product-spotlight-card" key={prod.sku}>
              <div className="image-container">
                <img
                  src={prod.imageUrl}
                  alt={prod.title}
                />
              </div>
              <div className="card-body">
                <div className="product-meta">
                  <span className={`stock-status-badge ${prod.statusClass}`}>{prod.status}</span>
                  <span className="product-sku">SKU: {prod.sku}</span>
                </div>
                <h5>{prod.title}</h5>
                <p className="product-price">{prod.price}</p>
                <div className="product-actions">
                  <button onClick={() => alert(`تعديل المنتج ${prod.sku}`)}>
                    تعديل المنتج
                  </button>
                  <button onClick={() => alert(`إدارة مخزون ${prod.sku}`)}>
                    {prod.actionText}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Footer Info */}
      <footer className="admin-footer-copyright">
        <p>© 2024 ميلانو لمستحضرات التجميل الفاخرة. جميع الحقوق محفوظة.</p>
        <div className="footer-links">
          <a href="#" onClick={(e) => { e.preventDefault(); alert('سياسة الخصوصية'); }}>سياسة الخصوصية</a>
          <a href="#" onClick={(e) => { e.preventDefault(); alert('بوابة الدعم'); }}>بوابة الدعم</a>
          <a href="#" onClick={(e) => { e.preventDefault(); alert('وثائق واجهة البرمجيات'); }}>وثائق واجهة البرمجيات</a>
        </div>
      </footer>
    </AdminLayout>
  )
}

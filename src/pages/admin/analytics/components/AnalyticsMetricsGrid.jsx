import { formatCurrency } from '../../../../services/productService.js'

export function AnalyticsMetricsGrid({ metrics, isLoading }) {
  return (
    <section className="metrics-grid-container">
      <article className="luxury-dashboard-card">
        <div className="card-top">
          <div className="icon-wrapper sales-icon">
            <span className="material-symbols-outlined">payments</span>
          </div>
          <span className="trend-indicator highlight-badge">الإيرادات</span>
        </div>
        <p className="card-title">إجمالي المبيعات</p>
        <h3 className="card-value">{isLoading ? '...' : formatCurrency(metrics.totalSales)}</h3>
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
        <h3 className="card-value">{isLoading ? '...' : metrics.totalOrders.toLocaleString()}</h3>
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
        <h3 className="card-value">{isLoading ? '...' : formatCurrency(metrics.averageOrderValue)}</h3>
        <p className="card-footer-text">معدل سلة المشتريات للعملية</p>
      </article>

      <article className="luxury-dashboard-card">
        <div className="card-top">
          <div className="icon-wrapper customers-icon">
            <span className="material-symbols-outlined">person_add</span>
          </div>
          <span className="trend-indicator highlight-badge" style={{ backgroundColor: 'var(--admin-color-tertiary-container)', color: 'var(--admin-color-on-tertiary-container)' }}>النمو</span>
        </div>
        <p className="card-title">العملاء الجدد</p>
        <h3 className="card-value">{isLoading ? '...' : (metrics?.newCustomers || 0).toLocaleString()}</h3>
        <p className="card-footer-text">عملاء جدد انضموا بالفترة</p>
      </article>

      <article className="luxury-dashboard-card">
        <div className="card-top">
          <div className="icon-wrapper customers-icon">
            <span className="material-symbols-outlined">favorite</span>
          </div>
          <span className="trend-indicator highlight-badge" style={{ backgroundColor: 'var(--admin-color-tertiary-container)', color: 'var(--admin-color-on-tertiary-container)' }}>الاهتمام</span>
        </div>
        <p className="card-title">إضافات المفضلة</p>
        <h3 className="card-value">{isLoading ? '...' : (metrics?.wishlistAdditions || 0).toLocaleString()}</h3>
        <p className="card-footer-text">عدد مرات الحفظ في المفضلة</p>
      </article>
    </section>
  )
}

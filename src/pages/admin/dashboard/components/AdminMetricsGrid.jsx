import { Link } from 'react-router-dom'
import { formatCurrency } from '../../../../services/productService.js'
import { TrendIndicator } from './TrendIndicator.jsx'

export function AdminMetricsGrid({ metrics, isLoading, newAvailabilityRequests }) {
  return (
    <>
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
          <p className="card-footer-text">قيمة الطلبات المسجلة في قاعدة البيانات</p>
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
          <p className="card-footer-text">عملاء مسجلون في الموقع</p>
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
        <Link className="luxury-dashboard-card" style={{ padding: '20px', textDecoration: 'none' }} to="/admin/search-insights?tab=requests">
          <p className="card-title">طلبات الإبلاغ الجديدة</p>
          <h3 className="card-value">{newAvailabilityRequests}</h3>
          <p className="card-footer-text">عرض طلبات المنتجات غير المتوفرة</p>
        </Link>
      </section>
    </>
  )
}

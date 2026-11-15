import { Link } from 'react-router-dom'
import { formatCurrency } from '../../../catalog/index.js'
import { TrendIndicator } from './TrendIndicator.jsx'

export function AdminMetricsGrid({ metrics, isLoading, newAvailabilityRequests }) {
  return (
    <section className="metrics-grid-container">
      <article className="luxury-dashboard-card">
        <div className="card-top">
          <p className="card-title">إجمالي المبيعات</p>
          <TrendIndicator trend={metrics.trends.sales} />
        </div>
        <h3 className="card-value">{isLoading ? '...' : formatCurrency(metrics.totalSales)}</h3>
        <p className="card-footer-text">قيمة الطلبات المسجلة في قاعدة البيانات</p>
      </article>

      <article className="luxury-dashboard-card">
        <div className="card-top">
          <p className="card-title">إجمالي الطلبات</p>
          <TrendIndicator trend={metrics.trends.orders} />
        </div>
        <h3 className="card-value">{isLoading ? '...' : metrics.totalOrders.toLocaleString()}</h3>
        <p className="card-footer-text">قيد المعالجة: {metrics.pendingOrders} طلباً</p>
      </article>

      <article className="luxury-dashboard-card">
        <div className="card-top">
          <p className="card-title">إجمالي العملاء</p>
          <TrendIndicator trend={metrics.trends.customers} />
        </div>
        <h3 className="card-value">{isLoading ? '...' : metrics.totalCustomers.toLocaleString()}</h3>
        <p className="card-footer-text">عملاء مسجلون في الموقع</p>
      </article>

      <article className="luxury-dashboard-card">
        <div className="card-top">
          <p className="card-title">الأكثر مبيعاً</p>
          <span className="trend-indicator highlight-badge">الأكثر رواجاً</span>
        </div>
        <h3 className="card-value">{isLoading ? '...' : metrics.bestSellerName}</h3>
        <p className="card-footer-text">{metrics.bestSellerFooter}</p>
      </article>

      <article className="luxury-dashboard-card">
        <div className="card-top">
          <p className="card-title">المنتجات النشطة</p>
        </div>
        <h3 className="card-value">{isLoading ? '...' : metrics.activeProducts}</h3>
        <p className="card-footer-text">مسودات: {metrics.draftProducts}</p>
      </article>

      <article className="luxury-dashboard-card">
        <div className="card-top">
          <p className="card-title">مخزون منخفض</p>
        </div>
        <h3 className="card-value card-value--alert">{isLoading ? '...' : metrics.lowStockProducts}</h3>
        <p className="card-footer-text">منتجات بكمية 10 أو أقل</p>
      </article>

      <article className="luxury-dashboard-card">
        <div className="card-top">
          <p className="card-title">قيمة المخزون</p>
        </div>
        <h3 className="card-value">{isLoading ? '...' : formatCurrency(metrics.inventoryValue)}</h3>
        <p className="card-footer-text">السعر × الكمية لكل المنتجات</p>
      </article>

      <Link className="luxury-dashboard-card" to="/admin/search-insights?tab=requests">
        <div className="card-top">
          <p className="card-title">طلبات الإبلاغ الجديدة</p>
          <span className="material-symbols-outlined card-link-arrow">arrow_left</span>
        </div>
        <h3 className="card-value">{newAvailabilityRequests}</h3>
        <p className="card-footer-text">عرض طلبات المنتجات غير المتوفرة</p>
      </Link>
    </section>
  )
}

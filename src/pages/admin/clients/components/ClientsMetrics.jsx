export function ClientsMetrics({
  loading,
  totalClients,
  activeClients,
  newClients,
  vipClients,
}) {
  return (
    <section className="metrics-grid-container">
      <article className="luxury-dashboard-card">
        <div className="card-top">
          <div className="icon-wrapper customers-icon">
            <span className="material-symbols-outlined">group</span>
          </div>
          <span className="trend-indicator positive">+12%</span>
        </div>
        <p className="card-title">إجمالي العملاء</p>
        <h3 className="card-value">{loading ? '...' : totalClients.toLocaleString('ar-EG')}</h3>
      </article>

      <article className="luxury-dashboard-card">
        <div className="card-top">
          <div className="icon-wrapper sales-icon">
            <span className="material-symbols-outlined">person_check</span>
          </div>
          <span className="trend-indicator positive">نشط الآن</span>
        </div>
        <p className="card-title">العملاء النشطون</p>
        <h3 className="card-value">{loading ? '...' : activeClients.toLocaleString('ar-EG')}</h3>
      </article>

      <article className="luxury-dashboard-card">
        <div className="card-top">
          <div className="icon-wrapper orders-icon">
            <span className="material-symbols-outlined">person_add</span>
          </div>
          <span className="trend-indicator positive">جديد</span>
        </div>
        <p className="card-title">عملاء جدد هذا الشهر</p>
        <h3 className="card-value">{loading ? '...' : newClients.toLocaleString('ar-EG')}</h3>
      </article>

      <article className="luxury-dashboard-card">
        <div className="card-top">
          <div className="icon-wrapper best-icon">
            <span className="material-symbols-outlined">star</span>
          </div>
          <span className="trend-indicator positive">VIP</span>
        </div>
        <p className="card-title">عملاء مميزون (&gt;5 طلبات)</p>
        <h3 className="card-value">{loading ? '...' : vipClients.toLocaleString('ar-EG')}</h3>
      </article>
    </section>
  )
}

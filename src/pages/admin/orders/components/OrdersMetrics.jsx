export function OrdersMetrics({
  isLoading,
  totalOrders,
  pendingOrders,
  shippedOrders,
  completedOrders,
}) {
  return (
    <section className="metrics-grid-container">
      <div className="luxury-dashboard-card" style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '20px' }}>
        <div className="icon-wrapper orders-icon" style={{ width: '48px', height: '48px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(107, 92, 79, 0.15)', color: 'var(--color-secondary)' }}>
          <span className="material-symbols-outlined" style={{ fontSize: '24px' }}>shopping_basket</span>
        </div>
        <div>
          <p className="card-title" style={{ fontSize: '12px', marginBottom: '4px' }}>إجمالي الطلبات</p>
          <p className="card-value" style={{ fontSize: '24px' }}>{isLoading ? '...' : totalOrders.toLocaleString()}</p>
        </div>
      </div>
      <div className="luxury-dashboard-card" style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '20px' }}>
        <div className="icon-wrapper sales-icon" style={{ width: '48px', height: '48px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(212, 175, 55, 0.15)', color: 'var(--color-primary)' }}>
          <span className="material-symbols-outlined" style={{ fontSize: '24px' }}>pending_actions</span>
        </div>
        <div>
          <p className="card-title" style={{ fontSize: '12px', marginBottom: '4px' }}>قيد التنفيذ</p>
          <p className="card-value" style={{ fontSize: '24px' }}>{isLoading ? '...' : pendingOrders}</p>
        </div>
      </div>
      <div className="luxury-dashboard-card" style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '20px' }}>
        <div className="icon-wrapper customers-icon" style={{ width: '48px', height: '48px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--admin-color-tertiary-container)', color: 'var(--admin-color-tertiary)' }}>
          <span className="material-symbols-outlined" style={{ fontSize: '24px' }}>local_shipping</span>
        </div>
        <div>
          <p className="card-title" style={{ fontSize: '12px', marginBottom: '4px' }}>في الطريق</p>
          <p className="card-value" style={{ fontSize: '24px' }}>{isLoading ? '...' : shippedOrders}</p>
        </div>
      </div>
      <div className="luxury-dashboard-card" style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '20px' }}>
        <div className="icon-wrapper" style={{ width: '48px', height: '48px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#d1fae5', color: '#065f46' }}>
          <span className="material-symbols-outlined" style={{ fontSize: '24px' }}>check_circle</span>
        </div>
        <div>
          <p className="card-title" style={{ fontSize: '12px', marginBottom: '4px' }}>مكتملة</p>
          <p className="card-value" style={{ fontSize: '24px' }}>{isLoading ? '...' : completedOrders.toLocaleString()}</p>
        </div>
      </div>
    </section>
  )
}

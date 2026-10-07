export function OrdersMetrics({
  isLoading,
  totalOrders = 0,
  newOrders = 0,
  processingOrders = 0,
  pendingOrders = 0,
  shippedOrders = 0,
  deliveredOrders = 0,
  completedOrders = 0,
  cancelledOrders = 0,
  statusFilter = 'all',
  setStatusFilter,
}) {
  const effectiveDelivered = deliveredOrders || completedOrders
  const effectiveProcessing = processingOrders || pendingOrders

  const cards = [
    {
      key: 'all',
      title: 'إجمالي الطلبات',
      count: totalOrders,
      icon: 'shopping_basket',
      bg: 'rgba(107, 92, 79, 0.15)',
      color: 'var(--color-secondary)',
    },
    {
      key: 'new',
      title: 'طلبات جديدة',
      count: newOrders,
      icon: 'fiber_new',
      bg: '#eff6ff',
      color: '#1d4ed8',
    },
    {
      key: 'processing',
      title: 'قيد التنفيذ',
      count: effectiveProcessing,
      icon: 'pending_actions',
      bg: 'rgba(212, 175, 55, 0.15)',
      color: 'var(--color-primary)',
    },
    {
      key: 'shipped',
      title: 'تم الشحن',
      count: shippedOrders,
      icon: 'local_shipping',
      bg: 'var(--admin-color-tertiary-container)',
      color: 'var(--admin-color-tertiary)',
    },
    {
      key: 'delivered',
      title: 'تم التوصيل',
      count: effectiveDelivered,
      icon: 'check_circle',
      bg: '#d1fae5',
      color: '#065f46',
    },
    {
      key: 'cancelled',
      title: 'طلبات ملغاة',
      count: cancelledOrders,
      icon: 'cancel',
      bg: '#fef2f2',
      color: '#b91c1c',
    },
  ]

  const handleCardClick = (key) => {
    if (setStatusFilter) {
      setStatusFilter(key)
    }
  }

  const handleKeyDown = (event, key) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      handleCardClick(key)
    }
  }

  return (
    <section className="metrics-grid-container">
      {cards.map((card) => {
        const isActive = statusFilter === card.key || (statusFilter === 'all' && card.key === 'all')
        return (
          <div
            key={card.key}
            role="button"
            tabIndex={0}
            onClick={() => handleCardClick(card.key)}
            onKeyDown={(e) => handleKeyDown(e, card.key)}
            className={`luxury-dashboard-card ${isActive ? 'active-filter-card' : ''}`}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '16px',
              padding: '20px',
              cursor: 'pointer',
              transition: 'all 200ms ease',
              border: isActive ? '2px solid var(--color-primary)' : '1px solid rgba(208, 197, 175, 0.3)',
              boxShadow: isActive ? '0 4px 14px rgba(115, 92, 0, 0.15)' : 'none',
              transform: isActive ? 'translateY(-2px)' : 'none',
            }}
          >
            <div
              className="icon-wrapper"
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '50%',
                display: 'grid',
                placeItems: 'center',
                backgroundColor: card.bg,
                color: card.color,
                flexShrink: 0,
              }}
            >
              <span
                className="material-symbols-outlined"
                style={{
                  fontSize: '24px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '24px',
                  height: '24px',
                  lineHeight: '24px',
                  textAlign: 'center',
                  margin: 0,
                  padding: 0,
                }}
              >
                {card.icon}
              </span>
            </div>
            <div>
              <p className="card-title" style={{ fontSize: '12px', marginBottom: '4px', fontWeight: isActive ? 'bold' : 'normal' }}>
                {card.title}
              </p>
              <p className="card-value" style={{ fontSize: '24px' }}>
                {isLoading ? '...' : card.count.toLocaleString()}
              </p>
            </div>
          </div>
        )
      })}
    </section>
  )
}

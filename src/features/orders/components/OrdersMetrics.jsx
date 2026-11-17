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
      bg: 'var(--pink-100, #fae4f1)',
      color: 'var(--pink-700, #b04b86)',
    },
    {
      key: 'processing',
      title: 'قيد التنفيذ',
      count: effectiveProcessing,
      icon: 'pending_actions',
      bg: 'var(--color-warning-container, #ffefc2)',
      color: 'var(--color-warning, #9a6b00)',
    },
    {
      key: 'shipped',
      title: 'تم الشحن',
      count: shippedOrders,
      icon: 'local_shipping',
      bg: 'var(--pink-300, #e7b7d5)',
      color: 'var(--pink-900, #471936)',
    },
    {
      key: 'delivered',
      title: 'تم التوصيل',
      count: effectiveDelivered,
      icon: 'check_circle',
      bg: 'var(--color-success-container, #dff0e2)',
      color: 'var(--color-success, #1e7e34)',
    },
    {
      key: 'cancelled',
      title: 'طلبات ملغاة',
      count: cancelledOrders,
      icon: 'cancel',
      bg: 'var(--color-danger-container, #ffdad6)',
      color: 'var(--color-danger, #ba1a1a)',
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
              border: isActive ? '2px solid var(--color-primary)' : '1px solid rgba(210, 121, 175, 0.3)',
              boxShadow: isActive ? '0 4px 14px rgba(176, 75, 134, 0.15)' : 'none',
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

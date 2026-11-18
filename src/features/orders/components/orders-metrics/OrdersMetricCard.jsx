export function OrdersMetricCard({ card, isActive, isLoading, onSelect }) {
  const handleKeyDown = (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      onSelect()
    }
  }

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onSelect}
      onKeyDown={handleKeyDown}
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
}

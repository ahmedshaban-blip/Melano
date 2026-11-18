const FILTER_ROW_STYLE = {
  display: 'flex',
  gap: '8px',
  borderBottom: '1px solid rgba(210, 121, 175, 0.15)',
  paddingBottom: '12px',
  direction: 'rtl',
  flexWrap: 'wrap'
}

const ACTIVE_BADGE_STYLE = {
  width: '18px',
  height: '18px',
  borderRadius: '50%',
  backgroundColor: 'var(--color-on-primary)',
  color: 'var(--color-primary)',
  fontSize: '10px',
  fontWeight: 'bold',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  lineHeight: '1'
}

const IDLE_BADGE_STYLE = {
  ...ACTIVE_BADGE_STYLE,
  backgroundColor: 'var(--color-primary)',
  color: 'var(--color-on-primary)'
}

function filterButtonStyle(isActive) {
  return {
    padding: '6px 12px',
    borderRadius: 'var(--radius-md)',
    border: isActive ? '1px solid var(--color-primary)' : '1px solid var(--color-outline-variant)',
    backgroundColor: isActive ? 'var(--color-primary)' : 'transparent',
    color: isActive ? 'var(--color-on-primary)' : 'var(--color-on-surface)',
    cursor: 'pointer',
    fontSize: '12px',
    fontWeight: '600',
    transition: 'all 0.2s',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px'
  }
}

export function ActivityFilterBar({ activityFilter, setActivityFilter, unreadCount }) {
  const filters = [
    { id: 'all', label: 'الكل' },
    { id: 'unread', label: 'غير المقروءة', badge: unreadCount },
    { id: 'orders', label: 'الطلبات' },
    { id: 'customers', label: 'العملاء' },
    { id: 'stock', label: 'المخزون' },
    { id: 'products', label: 'المنتجات' },
  ]

  return (
    <div style={FILTER_ROW_STYLE}>
      {filters.map(f => (
        <button
          key={f.id}
          onClick={() => setActivityFilter(f.id)}
          style={filterButtonStyle(activityFilter === f.id)}
        >
          <span>{f.label}</span>
          {f.badge !== undefined && f.badge > 0 && (
            <span style={activityFilter === f.id ? ACTIVE_BADGE_STYLE : IDLE_BADGE_STYLE}>
              <span style={{ display: 'inline-block', transform: 'translateY(-0.5px)' }}>{f.badge}</span>
            </span>
          )}
        </button>
      ))}
    </div>
  )
}

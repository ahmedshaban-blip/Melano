const MARK_ALL_BUTTON_STYLE = {
  background: 'transparent',
  border: 'none',
  color: 'var(--color-primary)',
  fontSize: '12px',
  fontWeight: 'bold',
  cursor: 'pointer',
  padding: '4px 8px',
  display: 'inline-flex',
  alignItems: 'center',
  gap: '4px',
  borderRadius: 'var(--radius-sm)',
  transition: 'background-color 0.2s'
}

export function ActivityActionRow({ filteredActivities, markAllAsRead }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'flex-start', paddingBottom: '4px', direction: 'rtl' }}>
      <button
        onClick={() => {
          const unreadIds = filteredActivities
            .filter(event => !event.isRead)
            .map(event => event.id)
          markAllAsRead(unreadIds)
        }}
        style={MARK_ALL_BUTTON_STYLE}
        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(176, 75, 134, 0.05)'}
        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
      >
        <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>done_all</span>
        تعليم الكل كمقروء
      </button>
    </div>
  )
}

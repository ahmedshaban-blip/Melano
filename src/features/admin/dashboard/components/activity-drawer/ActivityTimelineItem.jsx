const NEW_BADGE_STYLE = {
  fontSize: '10px',
  fontWeight: 'bold',
  backgroundColor: 'var(--color-primary)',
  color: 'var(--color-on-primary)',
  padding: '2px 8px',
  borderRadius: '999px',
  display: 'inline-block'
}

export function ActivityTimelineItem({ event, onClick }) {
  const isUnread = !event.isRead

  return (
    <div
      className={`timeline-item ${event.isNew ? 'is-new' : ''}`}
      onClick={onClick}
      style={{
        marginBottom: '16px',
        position: 'relative',
        transition: 'all 0.2s ease',
        cursor: 'pointer',
        borderRadius: '14px',
        padding: '12px 16px',
        border: isUnread ? '1px solid rgba(210, 121, 175, 0.35)' : '1px solid rgba(0, 0, 0, 0.05)',
        backgroundColor: isUnread ? 'rgba(210, 121, 175, 0.08)' : 'rgba(255, 255, 255, 0.03)'
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-2px)'
        e.currentTarget.style.boxShadow = '0 6px 20px rgba(0, 0, 0, 0.08)'
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'none'
        e.currentTarget.style.boxShadow = 'none'
      }}
    >
      <div className="timeline-badge" style={{ marginTop: '6px' }}>
        <span className={`badge-dot dot-${event.type}`} style={{
          ...(isUnread && {
            backgroundColor: 'var(--color-primary)',
            boxShadow: '0 0 0 4px rgba(176, 75, 134, 0.2)'
          })
        }}></span>
        <span className="line"></span>
      </div>
      <div className="timeline-content">
        <div className="timeline-content__headline-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <p className="item-title" style={{ fontWeight: isUnread ? 'bold' : '600', color: isUnread ? 'var(--color-primary)' : 'var(--color-on-surface)', margin: 0 }}>
            {event.title}
          </p>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {isUnread && (
              <span style={NEW_BADGE_STYLE}>
                جديد
              </span>
            )}
            <span className="material-symbols-outlined text-[16px]" style={{ color: 'var(--color-primary)', opacity: 0.8 }}>
              open_in_new
            </span>
          </div>
        </div>
        <p className="item-desc" style={{ color: isUnread ? 'var(--color-on-surface)' : 'var(--color-on-surface-variant)', fontSize: '13px', marginTop: '4px', marginBottom: 0 }}>
          {event.desc}
        </p>
        <div className="timeline-content__meta-row" style={{ display: 'flex', gap: '12px', marginTop: '6px', fontSize: '11px', color: 'var(--color-on-surface-variant)' }}>
          <p className="item-time" style={{ margin: 0 }}>{event.time}</p>
          {event.absoluteTime ? <p className="item-time item-time-absolute" style={{ margin: 0, opacity: 0.75 }}>{event.absoluteTime}</p> : null}
        </div>
      </div>
    </div>
  )
}

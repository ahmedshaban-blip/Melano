export function LiveActivityFeedItem({ event }) {
  return (
    <div className={`timeline-item ${event.isNew ? 'is-new' : ''}`}>
      <div className="timeline-badge">
        <span className={`badge-dot dot-${event.type}`}></span>
        <span className="line"></span>
      </div>
      <div className="timeline-content">
        <div className="timeline-content__headline-row">
          <p className="item-title">{event.title}</p>
          {event.isNew ? <span className="timeline-live-chip">جديد</span> : null}
        </div>
        <p className="item-desc">{event.desc}</p>
        <div className="timeline-content__meta-row">
          <p className="item-time">{event.time}</p>
          {event.absoluteTime ? <p className="item-time item-time-absolute">{event.absoluteTime}</p> : null}
        </div>
      </div>
    </div>
  )
}

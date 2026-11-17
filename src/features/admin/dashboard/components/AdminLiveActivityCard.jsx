export function AdminLiveActivityCard({
  isRealtimeConnected,
  unreadCount,
  audioNotice,
  isAudioBlocked,
  onUnlockAudio,
  notifications,
  onViewAllActivity,
}) {
  return (
    <div className="live-activity-card-wrapper">
      <div className="live-activity-card-header" style={{ display: 'flex', flexDirection: 'column', gap: '12px', borderBottom: '1px solid rgba(210, 121, 175, 0.15)', paddingBottom: '16px', marginBottom: '16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span className={`dashboard-live-pill ${isRealtimeConnected ? 'is-live' : 'is-pending'}`} style={{ padding: '6px 12px 7px', fontSize: '11px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px', lineHeight: '1' }}>
              <span className="dashboard-live-pill__dot" style={{ margin: 0 }}></span>
              <span style={{ display: 'inline-block', transform: 'translateY(-1px)' }}>
                {isRealtimeConnected ? 'مراقبة مباشرة' : 'جاري الاتصال'}
              </span>
            </span>
            <h4 style={{ margin: 0, fontSize: '18px', fontFamily: 'var(--font-heading)', fontWeight: '600' }}>النشاط المباشر</h4>
          </div>
          <span className={`live-badge ${unreadCount > 0 ? 'has-unread' : ''}`} style={{
            fontSize: '11px',
            padding: '6px 12px 7px',
            borderRadius: '999px',
            fontWeight: '700',
            background: unreadCount > 0 ? 'var(--color-primary)' : 'rgba(176, 75, 134, 0.08)',
            color: unreadCount > 0 ? 'var(--color-on-primary)' : 'var(--color-primary)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            lineHeight: '1',
            transition: 'all 0.2s ease'
          }}>
            <span style={{ display: 'inline-block', transform: 'translateY(-1px)' }}>
              {unreadCount} غير مقروء
            </span>
          </span>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', fontSize: '11px', color: 'var(--color-on-surface-variant)' }}>
          <span
            onClick={onUnlockAudio}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              cursor: 'pointer',
              padding: '4px 8px',
              borderRadius: '6px',
              backgroundColor: isAudioBlocked ? 'rgba(210, 121, 175, 0.12)' : 'transparent',
              color: isAudioBlocked ? 'var(--color-primary)' : 'inherit',
              fontWeight: isAudioBlocked ? '600' : 'normal',
              transition: 'all 0.2s ease',
              border: isAudioBlocked ? '1px dashed rgba(210, 121, 175, 0.3)' : '1px solid transparent'
            }}
            title={isAudioBlocked ? "اضغط هنا لتفعيل واختبار صوت التنبيهات" : "صوت التنبيه مفعّل ونشط"}
          >
            <span className="material-symbols-outlined" style={{ fontSize: '14px', animation: isAudioBlocked ? 'pulseAnim 2s infinite' : 'none' }}>
              {isAudioBlocked ? 'volume_off' : 'volume_up'}
            </span>
            <span>{audioNotice}</span>
          </span>
          {notifications.length > 0 && (
            <span style={{ fontSize: '10px', color: 'var(--color-primary)', fontWeight: '600' }}>
              آخر تحديث: {notifications[0].absoluteTime || 'الآن'}
            </span>
          )}
        </div>
      </div>

      <div className="timeline-feed">
        {notifications.length === 0 ? (
          <p className="text-on-surface-variant font-body-md" style={{ textAlign: 'center', padding: '24px 0' }}>لا يوجد نشاط لعرضه حالياً.</p>
        ) : null}
        {notifications.slice(0, 3).map((event) => (
          <div className={`timeline-item ${event.isNew ? 'is-new' : ''}`} key={event.id}>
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
        ))}
      </div>
      <button className="view-all-btn" onClick={onViewAllActivity} style={{ marginTop: '16px' }}>
        عرض السجل الكامل
      </button>
    </div>
  )
}

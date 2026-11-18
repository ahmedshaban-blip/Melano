export function LiveActivityStatusHeader({ isRealtimeConnected, unreadCount }) {
  return (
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
  )
}

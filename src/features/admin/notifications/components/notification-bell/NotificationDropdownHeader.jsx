export function NotificationDropdownHeader({ loading, onRefresh }) {
  return (
    <div
      style={{
        padding: '12px 16px',
        borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: 'rgba(0, 0, 0, 0.2)'
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span className="material-symbols-outlined" style={{ color: 'var(--gold-600, #735c00)', fontSize: '20px' }}>notifications_active</span>
        <span style={{ fontWeight: '700', fontSize: '14px' }}>تنبيهات المخزون</span>
      </div>
      <button
        onClick={onRefresh}
        style={{
          background: 'none',
          border: 'none',
          color: 'rgba(255,255,255,0.6)',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
        }}
        title="تحديث الإشعارات"
      >
        <span className={`material-symbols-outlined text-[16px] ${loading ? 'animate-spin' : ''}`}>refresh</span>
      </button>
    </div>
  )
}

export function AdminDashboardHeader({
  isRealtimeConnected,
  unreadCount,
  onOpenActivityDrawer,
  periodLabel,
  onToggleDatePicker,
  isExporting,
  onExport,
  children,
}) {
  return (
    <header className="dashboard-header">
      <div>
        <h2>نظرة عامة</h2>
        <p className="font-body-md text-on-surface-variant">مقاييس الأداء لشركة ميلانو لمستحضرات التجميل الفاخرة.</p>
      </div>
      <div className="header-actions" style={{ position: 'relative' }}>
        <button
          type="button"
          className="dashboard-notification-trigger"
          onClick={onOpenActivityDrawer}
          aria-label="فتح سجل الأنشطة والإشعارات"
        >
          <span className="dashboard-notification-trigger__icon material-symbols-outlined">notifications</span>
          <span className="dashboard-notification-trigger__copy">
            <strong>الإشعارات المباشرة</strong>
            <small>{isRealtimeConnected ? 'الاتصال المباشر يعمل الآن' : 'جاري تهيئة الاتصال المباشر'}</small>
          </span>
          <span className={`dashboard-notification-trigger__count ${unreadCount > 0 ? 'has-unread' : ''}`}>
            {unreadCount}
          </span>
        </button>
        <button
          className="date-badge"
          onClick={onToggleDatePicker}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            cursor: 'pointer',
            background: 'var(--color-surface-container-low)',
            border: '1px solid rgba(208, 197, 175, 0.3)',
            padding: '8px 16px',
            borderRadius: 'var(--radius-lg)',
            color: 'var(--color-on-surface)',
            fontFamily: 'inherit',
            fontSize: 'inherit',
            fontWeight: '500'
          }}
        >
          <span className="material-symbols-outlined text-[20px]">calendar_today</span>
          <span>{periodLabel}</span>
          <span className="material-symbols-outlined text-[16px]" style={{ marginRight: '4px' }}>
            expand_more
          </span>
        </button>

        {children}

        <button
          className="export-btn"
          onClick={onExport}
          disabled={isExporting}
        >
          {isExporting ? 'جاري التصدير...' : 'تصدير البيانات'}
        </button>
      </div>
    </header>
  )
}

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
      <div className="header-actions">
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
        <button className="date-badge" onClick={onToggleDatePicker}>
          <span className="material-symbols-outlined">calendar_today</span>
          <span>{periodLabel}</span>
          <span className="material-symbols-outlined date-badge__chevron">expand_more</span>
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

const BANNER_STYLE = {
  backgroundColor: 'rgba(176, 75, 134, 0.08)',
  border: '1px solid rgba(176, 75, 134, 0.2)',
  borderRadius: '12px',
  padding: '12px 16px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '12px',
  direction: 'rtl'
}

const ENABLE_BUTTON_STYLE = {
  backgroundColor: 'var(--color-primary)',
  color: 'var(--color-on-primary)',
  border: 'none',
  borderRadius: '20px',
  padding: '6px 14px',
  fontSize: '11px',
  fontWeight: 'bold',
  cursor: 'pointer',
  whiteSpace: 'nowrap',
  flexShrink: 0
}

export function NotificationPermissionBanner({ onEnable }) {
  return (
    <div style={BANNER_STYLE}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <span className="material-symbols-outlined text-primary" style={{ fontSize: '22px' }}>notifications_active</span>
        <div>
          <h4 style={{ margin: 0, fontSize: '13px', fontWeight: 'bold' }}>تفعيل إشعارات المتصفح</h4>
          <p style={{ margin: '2px 0 0 0', fontSize: '11px', color: 'var(--color-on-surface-variant)' }}>
            احصل على تنبيهات سطح المكتب فور وصول طلب جديد أو نفاد مخزون
          </p>
        </div>
      </div>
      <button
        type="button"
        onClick={onEnable}
        style={ENABLE_BUTTON_STYLE}
      >
        تفعيل الإشعارات
      </button>
    </div>
  )
}

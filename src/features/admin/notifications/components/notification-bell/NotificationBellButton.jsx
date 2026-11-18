export function NotificationBellButton({ isOpen, setIsOpen, loadNotifications, totalAlerts }) {
  return (
    <button
      type="button"
      onClick={() => {
        setIsOpen(!isOpen)
        if (!isOpen) loadNotifications()
      }}
      aria-label="تنبيهات المخزون"
      style={{
        position: 'relative',
        background: 'linear-gradient(135deg, var(--pink-50, #fdf0f7) 0%, var(--pink-100, #fae4f1) 100%)',
        border: '1px solid var(--accent-soft-border, rgba(210, 121, 175, 0.20))',
        borderRadius: '50%',
        width: '42px',
        height: '42px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'var(--color-primary, #d279af)',
        cursor: 'pointer',
        boxShadow: '0 2px 8px rgba(176, 75, 134, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.9)',
        transition: 'all 150ms ease',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = 'var(--color-primary, #d279af)'
        e.currentTarget.style.boxShadow = '0 4px 12px rgba(176, 75, 134, 0.18)'
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = 'var(--accent-soft-border, rgba(176, 75, 134, 0.22))'
        e.currentTarget.style.boxShadow = '0 2px 8px rgba(176, 75, 134, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.9)'
      }}
    >
      <span className="material-symbols-outlined" style={{ fontSize: '22px', fontWeight: '600' }}>notifications</span>
      {totalAlerts > 0 && (
        <span
          style={{
            position: 'absolute',
            top: '-3px',
            right: '-3px',
            backgroundColor: 'var(--pink-700, #b04b86)',
            color: '#ffffff',
            fontSize: '11px',
            fontWeight: '800',
            borderRadius: '12px',
            padding: '2px 6px',
            lineHeight: '1',
            boxShadow: '0 2px 6px rgba(225, 29, 72, 0.4)',
            border: '2px solid #ffffff'
          }}
        >
          {totalAlerts}
        </span>
      )}
    </button>
  )
}

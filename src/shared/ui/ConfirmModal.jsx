export function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title = 'تأكيد الإجراء',
  message,
  confirmText = 'تأكيد',
  cancelText = 'إلغاء',
  confirmVariant = 'primary',
  icon = 'help_outline',
  isLoading = false,
}) {
  if (!isOpen) return null

  const getHeaderIconColor = () => {
    if (confirmVariant === 'danger') return 'var(--color-error)'
    if (confirmVariant === 'warning') return 'var(--color-warning, #9a6b00)'
    return 'var(--color-primary)'
  }

  const getConfirmBtnStyle = () => {
    if (confirmVariant === 'danger') {
      return { backgroundColor: 'var(--color-error)', color: '#ffffff' }
    }
    if (confirmVariant === 'warning') {
      return { backgroundColor: 'var(--color-warning, #9a6b00)', color: '#ffffff' }
    }
    return { backgroundColor: 'var(--color-primary)', color: '#ffffff' }
  }

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      zIndex: 1100,
      backgroundColor: 'rgba(0, 0, 0, 0.45)',
      backdropFilter: 'blur(6px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
      animation: 'fadeIn 0.2s ease-out'
    }}>
      <div style={{
        backgroundColor: 'var(--color-surface-container-lowest, #ffffff)',
        borderRadius: 'var(--radius-xl, 20px)',
        border: '1px solid var(--divider-soft, rgba(210, 121, 175, 0.28))',
        width: '100%',
        maxWidth: '440px',
        padding: '28px',
        boxShadow: 'var(--admin-shadow-luxury, 0 20px 40px rgba(0,0,0,0.15))',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        gap: '16px',
        position: 'relative'
      }}>
        <button
          onClick={onClose}
          disabled={isLoading}
          style={{
            position: 'absolute',
            top: '16px',
            left: '16px',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: 'var(--color-outline)'
          }}
          aria-label="إغلاق"
        >
          <span className="material-symbols-outlined">close</span>
        </button>

        <div style={{
          width: '56px',
          height: '56px',
          borderRadius: '50%',
          backgroundColor: 'var(--color-surface-container-low, #f7f5f0)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          border: '1px solid var(--divider-soft, rgba(210, 121, 175, 0.18))',
          color: getHeaderIconColor()
        }}>
          <span className="material-symbols-outlined" style={{ fontSize: '28px' }}>{icon}</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <h3 style={{
            margin: 0,
            fontSize: '19px',
            fontWeight: '700',
            color: 'var(--color-on-surface)',
            fontFamily: 'var(--font-heading)'
          }}>
            {title}
          </h3>
          <p style={{
            margin: 0,
            fontSize: '14px',
            color: 'var(--color-on-surface-variant)',
            lineHeight: '1.6'
          }}>
            {message}
          </p>
        </div>

        <div style={{ display: 'flex', gap: '12px', width: '100%', marginTop: '8px' }}>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            style={{
              flex: 1,
              padding: '12px 18px',
              borderRadius: 'var(--radius-lg, 12px)',
              border: 'none',
              cursor: isLoading ? 'wait' : 'pointer',
              fontWeight: 'bold',
              fontSize: '14px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              transition: 'all 0.15s ease',
              ...getConfirmBtnStyle()
            }}
          >
            {isLoading ? (
              <span className="material-symbols-outlined spin" style={{ fontSize: '18px' }}>sync</span>
            ) : (
              confirmText
            )}
          </button>

          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            style={{
              padding: '12px 18px',
              borderRadius: 'var(--radius-lg, 12px)',
              border: '1px solid var(--color-outline-variant)',
              backgroundColor: 'transparent',
              color: 'var(--color-on-surface-variant)',
              cursor: 'pointer',
              fontWeight: '600',
              fontSize: '14px',
              transition: 'all 0.15s ease'
            }}
          >
            {cancelText}
          </button>
        </div>
      </div>
    </div>
  )
}

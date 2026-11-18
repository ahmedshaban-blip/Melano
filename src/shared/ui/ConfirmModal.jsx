import {
  getHeaderIconColor,
  modalActionsRowStyle,
  modalCardStyle,
  modalCloseButtonStyle,
  modalIconCircleStyle,
  modalOverlayStyle,
  modalTextBlockStyle,
} from './confirm-modal/confirmModalLayoutStyles.js'
import {
  confirmButtonStyle,
  modalCancelButtonStyle,
  modalMessageStyle,
  modalTitleStyle,
} from './confirm-modal/confirmModalActionStyles.js'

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

  return (
    <div style={modalOverlayStyle}>
      <div style={modalCardStyle}>
        <button
          onClick={onClose}
          disabled={isLoading}
          style={modalCloseButtonStyle}
          aria-label="إغلاق"
        >
          <span className="material-symbols-outlined">close</span>
        </button>

        <div style={{ ...modalIconCircleStyle, color: getHeaderIconColor(confirmVariant) }}>
          <span className="material-symbols-outlined" style={{ fontSize: '28px' }}>{icon}</span>
        </div>

        <div style={modalTextBlockStyle}>
          <h3 style={modalTitleStyle}>{title}</h3>
          <p style={modalMessageStyle}>{message}</p>
        </div>

        <div style={modalActionsRowStyle}>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            style={confirmButtonStyle(isLoading, confirmVariant)}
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
            style={modalCancelButtonStyle}
          >
            {cancelText}
          </button>
        </div>
      </div>
    </div>
  )
}

export const modalTitleStyle = {
  margin: 0,
  fontSize: '19px',
  fontWeight: '700',
  color: 'var(--color-on-surface)',
  fontFamily: 'var(--font-heading)',
}

export const modalMessageStyle = {
  margin: 0,
  fontSize: '14px',
  color: 'var(--color-on-surface-variant)',
  lineHeight: '1.6',
}

export const modalConfirmButtonBaseStyle = {
  flex: 1,
  padding: '12px 18px',
  borderRadius: 'var(--radius-lg, 12px)',
  border: 'none',
  fontWeight: 'bold',
  fontSize: '14px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '6px',
  transition: 'all 0.15s ease',
}

export const modalCancelButtonStyle = {
  padding: '12px 18px',
  borderRadius: 'var(--radius-lg, 12px)',
  border: '1px solid var(--color-outline-variant)',
  backgroundColor: 'transparent',
  color: 'var(--color-on-surface-variant)',
  cursor: 'pointer',
  fontWeight: '600',
  fontSize: '14px',
  transition: 'all 0.15s ease',
}

// Confirm-button colour follows the variant; `danger`/`warning`/`primary`.
export function getConfirmBtnStyle(confirmVariant) {
  if (confirmVariant === 'danger') {
    return { backgroundColor: 'var(--color-error)', color: '#ffffff' }
  }
  if (confirmVariant === 'warning') {
    return { backgroundColor: 'var(--color-warning, #9a6b00)', color: '#ffffff' }
  }
  return { backgroundColor: 'var(--color-primary)', color: '#ffffff' }
}

export function confirmButtonStyle(isLoading, confirmVariant) {
  return {
    ...modalConfirmButtonBaseStyle,
    cursor: isLoading ? 'wait' : 'pointer',
    ...getConfirmBtnStyle(confirmVariant),
  }
}

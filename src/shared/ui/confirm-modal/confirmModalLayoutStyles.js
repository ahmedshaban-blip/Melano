export const modalOverlayStyle = {
  position: 'fixed',
  inset: 0,
  zIndex: 1100,
  backgroundColor: 'rgba(0, 0, 0, 0.45)',
  backdropFilter: 'blur(6px)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '20px',
  animation: 'fadeIn 0.2s ease-out',
}

export const modalCardStyle = {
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
  position: 'relative',
}

export const modalCloseButtonStyle = {
  position: 'absolute',
  top: '16px',
  left: '16px',
  background: 'none',
  border: 'none',
  cursor: 'pointer',
  color: 'var(--color-outline)',
}

export const modalIconCircleStyle = {
  width: '56px',
  height: '56px',
  borderRadius: '50%',
  backgroundColor: 'var(--color-surface-container-low, #f7f5f0)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  border: '1px solid var(--divider-soft, rgba(210, 121, 175, 0.18))',
}

export const modalTextBlockStyle = { display: 'flex', flexDirection: 'column', gap: '8px' }

export const modalActionsRowStyle = { display: 'flex', gap: '12px', width: '100%', marginTop: '8px' }

// Header icon colour follows the confirm variant.
export function getHeaderIconColor(confirmVariant) {
  if (confirmVariant === 'danger') return 'var(--color-error)'
  if (confirmVariant === 'warning') return 'var(--color-warning, #9a6b00)'
  return 'var(--color-primary)'
}

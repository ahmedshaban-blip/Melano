export function OrderStatusCancelledBanner() {
  return (
    <div
      style={{
        backgroundColor: 'rgba(186, 26, 26, 0.08)',
        color: '#ba1a1a',
        padding: '1rem',
        borderRadius: 'var(--radius-lg)',
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        marginBottom: '1.5rem',
        fontWeight: '600',
      }}
    >
      <span className="material-symbols-outlined" style={{ fontSize: '1.5rem' }}>
        cancel
      </span>
      <span>هذا الطلب ملغي.</span>
    </div>
  )
}

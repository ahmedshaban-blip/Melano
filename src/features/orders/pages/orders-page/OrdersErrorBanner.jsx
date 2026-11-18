export function OrdersErrorBanner({ errorMessage }) {
  return (
    <div className="luxury-dashboard-card" style={{ marginBottom: '24px', color: 'var(--color-error)', padding: '16px' }}>
      {errorMessage}
    </div>
  )
}

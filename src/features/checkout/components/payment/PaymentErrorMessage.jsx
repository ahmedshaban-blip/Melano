export default function PaymentErrorMessage({ children }) {
  if (!children) {
    return null
  }

  return (
    <div className="payment-error-message" style={{
      color: '#ba1a1a',
      background: '#ffdad6',
      padding: 'var(--space-2) var(--space-3)',
      marginBottom: 'var(--space-4)',
      borderRadius: 'var(--radius-md)',
      fontWeight: '600'
    }}>
      {children}
    </div>
  )
}

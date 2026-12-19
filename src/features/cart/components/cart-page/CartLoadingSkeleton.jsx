export function CartLoadingSkeleton() {
  const blockStyle = {
    borderRadius: 'var(--radius-md)',
    background: 'linear-gradient(90deg, rgba(210,121,175,0.08) 0%, rgba(210,121,175,0.16) 50%, rgba(210,121,175,0.08) 100%)',
  }

  return (
    <div
      className="shopping-cart-layout"
      role="status"
      aria-live="polite"
      aria-label="جاري تحميل حقيبة التسوق..."
    >
      <div className="shopping-cart-lines" style={{ display: 'grid', gap: 'var(--space-2)' }}>
        {[0, 1].map((key) => (
          <div
            key={key}
            className="shopping-cart-line"
            style={{ minHeight: '116px', padding: 'var(--space-3)', gap: 'var(--space-3)' }}
            aria-hidden="true"
          >
            <div style={{ ...blockStyle, width: '76px', height: '90px', flex: 'none' }} />
            <div style={{ display: 'grid', gap: '0.65rem', flex: 1 }}>
              <div style={{ ...blockStyle, height: '18px', width: '68%' }} />
              <div style={{ ...blockStyle, height: '14px', width: '32%' }} />
              <div style={{ ...blockStyle, height: '30px', width: '110px' }} />
            </div>
          </div>
        ))}
      </div>
      <div
        className="shopping-cart-summary"
        style={{ minHeight: '280px', gap: 'var(--space-2)' }}
        aria-hidden="true"
      >
        <div style={{ ...blockStyle, height: '24px', width: '48%' }} />
        <div style={{ ...blockStyle, height: '16px', width: '100%' }} />
        <div style={{ ...blockStyle, height: '16px', width: '100%' }} />
        <div style={{ ...blockStyle, height: '16px', width: '80%' }} />
        <div style={{ ...blockStyle, height: '52px', width: '100%', marginTop: 'var(--space-2)' }} />
      </div>
      <span className="visually-hidden">جاري تحميل حقيبة التسوق...</span>
    </div>
  )
}

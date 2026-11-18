export function EmptyArrivalsState() {
  return (
    <div style={{
      display: 'grid',
      placeItems: 'center',
      textAlign: 'center',
      padding: 'var(--space-10) var(--space-6)',
      background: 'var(--color-surface-container-low)',
      border: '1px dashed var(--accent-soft-border)',
      borderRadius: 'var(--radius-lg)',
      gap: 'var(--space-3)',
      marginBlock: 'var(--space-4)',
    }}>
      <div style={{
        width: '4.5rem',
        height: '4.5rem',
        borderRadius: '50%',
        background: 'var(--accent-soft-gradient)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        border: '1px dashed var(--accent-soft-border)',
      }}>
        <span className="material-symbols-outlined" style={{ fontSize: '2rem', color: 'var(--color-primary)' }}>
          new_releases
        </span>
      </div>
      <h3 style={{
        fontFamily: 'var(--font-heading)',
        fontSize: 'var(--font-size-headline-sm)',
        color: 'var(--color-primary)',
        margin: 0,
      }}>
        لا توجد منتجات جديدة بعد
      </h3>
      <p style={{
        maxWidth: '22rem',
        fontSize: 'var(--font-size-body-md)',
        color: 'var(--color-on-surface-variant)',
        lineHeight: 1.7,
        margin: 0,
      }}>
        نعمل على إضافة أحدث المنتجات إلى المتجر. تابعنا لتعرف أول بأول بالمنتجات الجديدة.
      </p>
    </div>
  )
}

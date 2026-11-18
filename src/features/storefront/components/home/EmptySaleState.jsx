export function EmptySaleState() {
  return (
    <div style={{
      display: 'grid',
      placeItems: 'center',
      textAlign: 'center',
      padding: 'var(--space-10) var(--space-6)',
      background: 'linear-gradient(135deg, var(--color-surface-container-low) 0%, var(--color-surface-container) 100%)',
      border: '1px solid var(--accent-soft-border)',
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
        border: '1px solid var(--accent-soft-border)',
      }}>
        <span className="material-symbols-outlined" style={{ fontSize: '2rem', color: 'var(--color-primary)' }}>
          local_offer
        </span>
      </div>
      <h3 style={{
        fontFamily: 'var(--font-heading)',
        fontSize: 'var(--font-size-headline-sm)',
        color: 'var(--color-primary)',
        margin: 0,
      }}>
        عروض الموسم قادمة قريباً
      </h3>
      <p style={{
        maxWidth: '22rem',
        fontSize: 'var(--font-size-body-md)',
        color: 'var(--color-on-surface-variant)',
        lineHeight: 1.7,
        margin: 0,
      }}>
        نعمل على تحضير أفضل العروض الموسمية والتخفيضات الحصرية. ترقب المفاجآت قريباً.
      </p>
      <a
        href="/collection"
        className="button button--primary"
        style={{ marginTop: 'var(--space-1)', textDecoration: 'none' }}
      >
        تصفحي المجموعة الكاملة
      </a>
    </div>
  )
}

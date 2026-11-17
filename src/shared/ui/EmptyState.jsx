import { Link } from 'react-router-dom'

export function EmptyState({ title, description, icon = '✧', ctaText, ctaLink }) {
  return (
    <section className="empty-state" style={{
      display: 'grid',
      placeItems: 'center',
      textAlign: 'center',
      padding: 'var(--space-8) var(--space-4)',
      border: '1px dashed var(--accent-soft-border, rgba(210, 121, 175, 0.28))',
      background: 'var(--color-surface-container-low)',
      borderRadius: 'var(--radius-lg)',
      gap: 'var(--space-2)',
      marginBlock: 'var(--space-4)',
      width: '100%',
      maxWidth: '36rem',
      marginInline: 'auto'
    }}>
      <span style={{ fontSize: '3.5rem', color: 'var(--color-primary)' }} aria-hidden="true">{icon}</span>
      <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: 'var(--font-size-headline-sm)', color: 'var(--color-primary)', margin: 0, fontWeight: 700 }}>
        {title}
      </h2>
      <p style={{ maxWidth: '24rem', fontSize: 'var(--font-size-body-md)', color: 'var(--color-on-surface-variant)', lineHeight: 1.6, margin: 0 }}>
        {description}
      </p>
      {ctaText && ctaLink && (
        <Link to={ctaLink} className="button button--primary" style={{
          marginTop: 'var(--space-2)',
          textDecoration: 'none',
          minWidth: '12rem',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          {ctaText}
        </Link>
      )}
    </section>
  )
}

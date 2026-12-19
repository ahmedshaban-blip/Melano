import { Link } from 'react-router-dom'

export function EmptyCartState() {
  return (
    <div className="cart-empty-state" style={{
      display: 'grid',
      placeItems: 'center',
      textAlign: 'center',
      padding: 'var(--space-8) var(--space-4)',
      border: '1px dashed var(--divider-soft, rgba(210, 121, 175, 0.28))',
      background: 'var(--color-surface-container-low)',
      borderRadius: 'var(--radius-lg)',
      gap: 'var(--space-2)',
      marginBlock: 'var(--space-4)',
      width: '100%'
    }}>
      <svg
        width="56"
        height="56"
        viewBox="0 0 24 24"
        fill="none"
        stroke="var(--color-primary)"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        style={{ opacity: 0.85 }}
      >
        <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
        <path d="M3 6h18" />
        <path d="M16 10a4 4 0 0 1-8 0" />
      </svg>
      <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: 'var(--font-size-headline-sm)', color: 'var(--color-primary)', margin: 0 }}>
        حقيبة التسوق فارغة
      </h3>
      <p style={{ maxWidth: '24rem', fontSize: 'var(--font-size-body-md)', color: 'var(--color-on-surface-variant)', lineHeight: 1.6, margin: 0 }}>
        تبدو حقيبة التسوق الخاصة بك فارغة حالياً. تصفح مجموعتنا الحصرية واختار ما يناسبك.
      </p>
      <Link to="/collection" className="button button--primary" style={{
        marginTop: 'var(--space-2)',
        textDecoration: 'none',
        minWidth: '12rem',
        justifyContent: 'center',
        alignItems: 'center'
      }}>
        تصفح المنتجات
      </Link>
    </div>
  )
}

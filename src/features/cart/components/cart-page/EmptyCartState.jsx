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
      <span style={{ fontSize: '3.5rem', color: 'var(--color-primary)' }} aria-hidden="true">🛒</span>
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

import { Link } from 'react-router-dom'
import { AccountAuthIcon } from './AccountAuthIcon.jsx'

const cardStyle = {
    display: 'grid',
    placeItems: 'center',
    textAlign: 'center',
    padding: 'clamp(2.5rem, 6vw, 3.5rem) clamp(1.5rem, 4vw, 2.5rem)',
    border: '1px solid rgba(116, 37, 84, 0.16)',
    background: 'var(--color-surface-container-lowest, #ffffff)',
    boxShadow: '0 1rem 2.5rem rgba(71, 25, 54, 0.06)',
    borderRadius: 'var(--radius-xl, 1.25rem)',
    gap: 'var(--space-3)',
    width: '100%',
    maxWidth: '30rem',
    marginInline: 'auto',
}

export function AccountAuthRequired({ loginCtaLink }) {
    return (
        <section
            className="account-page app-container"
            style={{ display: 'grid', placeItems: 'center', minHeight: '60vh', paddingBlock: 'var(--space-6)' }}
        >
            <div className="empty-state" style={cardStyle}>
                <AccountAuthIcon />
                <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: 'var(--font-size-headline-sm)', color: '#2b1824', margin: 0, fontWeight: 700 }}>
                    تسجيل الدخول مطلوب
                </h2>
                <p style={{ maxWidth: '22rem', fontSize: 'var(--font-size-body-md)', color: 'var(--color-on-surface-variant)', lineHeight: 1.7, margin: 0 }}>
                    يرجى تسجيل الدخول أولاً للوصول إلى بيانات حسابكِ وطلباتكِ وعناوينكِ المحفوظة.
                </p>
                <div style={{ display: 'grid', gap: '0.75rem', width: '100%', maxWidth: '16rem', marginTop: 'var(--space-2)' }}>
                    <Link
                        to={loginCtaLink}
                        className="button button--primary"
                        style={{ textDecoration: 'none', width: '100%', minHeight: '3rem', borderRadius: '999px', justifyContent: 'center', alignItems: 'center' }}
                    >
                        تسجيل الدخول
                    </Link>
                    <Link
                        to="/collection"
                        style={{ textDecoration: 'none', color: '#6e2853', fontSize: 'var(--font-size-label-md)', fontWeight: 600, paddingBlock: '0.35rem' }}
                    >
                        تصفحي المنتجات بدلاً من ذلك
                    </Link>
                </div>
            </div>
        </section>
    )
}

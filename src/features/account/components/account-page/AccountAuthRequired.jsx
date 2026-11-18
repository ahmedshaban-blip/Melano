import { EmptyState } from '../../../../shared/ui/EmptyState.jsx'

export function AccountAuthRequired({ loginCtaLink }) {
    return (
        <>
            <section className="account-page app-container" style={{ display: 'grid', placeItems: 'center', minHeight: '60vh' }}>
                <EmptyState
                    icon="👤"
                    title="تسجيل الدخول مطلوب"
                    description="يرجى تسجيل الدخول أولاً للوصول إلى حسابك."
                    ctaText="تسجيل الدخول"
                    ctaLink={loginCtaLink}
                />
            </section>
        </>
    )
}

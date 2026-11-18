import { SignUpFooter } from './SignUpFooter.jsx'
import { SignUpForm } from './SignUpForm.jsx'
import { SignUpGoogleIcon } from './SignUpGoogleIcon.jsx'

export function SignUpCard({
    authErrorMessage,
    authSuccessMessage,
    isPasswordVisible,
    isSubmitting,
    loginHref,
    onGoogleSignUp,
    onSubmit,
    onTogglePassword,
}) {
    return (
        <section className="signup-panel" aria-labelledby="signup-title">
            <div className="signup-card">
                <header className="signup-intro">
                    <h2 id="signup-title">إنشاء حساب</h2>
                    <p>ادخل إلى عالمنا الخاص. سجل لتبدأ رحلتك.</p>
                </header>

                <button className="signup-google-button" type="button" onClick={onGoogleSignUp} disabled={isSubmitting}>
                    <SignUpGoogleIcon />
                    <span>المتابعة باستخدام جوجل</span>
                </button>

                <div className="signup-divider">
                    <span />
                    <p>أو عبر البريد الإلكتروني</p>
                    <span />
                </div>

                <SignUpForm
                    authErrorMessage={authErrorMessage}
                    authSuccessMessage={authSuccessMessage}
                    isPasswordVisible={isPasswordVisible}
                    isSubmitting={isSubmitting}
                    onSubmit={onSubmit}
                    onTogglePassword={onTogglePassword}
                />

                <SignUpFooter loginHref={loginHref} />
            </div>
        </section>
    )
}

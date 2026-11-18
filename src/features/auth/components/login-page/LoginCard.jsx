import { LoginForm } from './LoginForm.jsx'
import { LoginGoogleIcon } from './LoginGoogleIcon.jsx'
import { LoginSignupPrompt } from './LoginSignupPrompt.jsx'

export function LoginCard({
    authErrorMessage,
    isPasswordVisible,
    isSubmitting,
    onGoogleLogin,
    onSubmit,
    onTogglePassword,
    signupHref,
}) {
    return (
        <section className="login-panel" aria-labelledby="login-title">
            <div className="login-card">
                <div className="login-intro">
                    <h2 id="login-title">مرحباً بعودتكِ</h2>
                    <p>يرجى إدخال بيانات الاعتماد الخاصة بكِ للوصول إلى جناحكِ الفاخر.</p>
                </div>

                <button className="login-google-button" type="button" onClick={onGoogleLogin} disabled={isSubmitting}>
                    <LoginGoogleIcon />
                    <span>تسجيل الدخول بواسطة جوجل</span>
                </button>

                <div className="login-divider">
                    <span />
                    <p>أو بالبريد الإلكتروني</p>
                    <span />
                </div>

                <LoginForm
                    authErrorMessage={authErrorMessage}
                    isPasswordVisible={isPasswordVisible}
                    isSubmitting={isSubmitting}
                    onSubmit={onSubmit}
                    onTogglePassword={onTogglePassword}
                />

                <LoginSignupPrompt signupHref={signupHref} />
            </div>
        </section>
    )
}

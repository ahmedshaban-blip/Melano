import { Link } from 'react-router-dom'

export function LoginForm({ authErrorMessage, isPasswordVisible, isSubmitting, onSubmit, onTogglePassword }) {
    return (
        <form className="login-form" onSubmit={onSubmit}>
            <label className="login-field" htmlFor="login-email">
                <span>عنوان البريد الإلكتروني</span>
                <input id="login-email" name="email" placeholder="your@email.com" type="email" required />
            </label>

            <label className="login-field login-field--password" htmlFor="login-password">
                <span>كلمة المرور</span>
                <input
                    id="login-password"
                    name="password"
                    placeholder="••••••••"
                    type={isPasswordVisible ? 'text' : 'password'}
                    required
                />
                <button
                    type="button"
                    aria-label="إظهار كلمة المرور"
                    onClick={onTogglePassword}
                >
                    👁
                </button>
            </label>

            {authErrorMessage ? (
                <p className="auth-form-message auth-form-message--error" role="alert">
                    {authErrorMessage}
                </p>
            ) : null}

            <Link className="login-forgot-link" to="/login">
                نسيتِ كلمة المرور؟
            </Link>

            <button className="login-submit" type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'جاري تسجيل الدخول...' : 'تسجيل الدخول'}
                <span aria-hidden="true">←</span>
            </button>
        </form>
    )
}

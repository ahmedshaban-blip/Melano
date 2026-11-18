import { Link } from 'react-router-dom'

export function SignUpForm({
    authErrorMessage,
    authSuccessMessage,
    isPasswordVisible,
    isSubmitting,
    onSubmit,
    onTogglePassword,
}) {
    return (
        <form className="signup-form" onSubmit={onSubmit}>
            <div className="signup-name-grid">
                <label className="signup-field" htmlFor="first-name">
                    <span>الاسم الأول</span>
                    <input id="first-name" name="firstName" placeholder="الاسم الأول" type="text" required />
                </label>

                <label className="signup-field" htmlFor="last-name">
                    <span>اسم العائلة</span>
                    <input id="last-name" name="lastName" placeholder="اسم العائلة" type="text" required />
                </label>
            </div>

            <label className="signup-field" htmlFor="signup-email">
                <span>عنوان البريد الإلكتروني</span>
                <input
                    id="signup-email"
                    name="email"
                    placeholder="name@example.com"
                    type="email"
                    dir="ltr"
                    required
                />
            </label>

            <label className="signup-field signup-field--password" htmlFor="signup-password">
                <span>كلمة المرور</span>
                <input
                    id="signup-password"
                    name="password"
                    placeholder="٨ رموز على الأقل"
                    type={isPasswordVisible ? 'text' : 'password'}
                    dir="ltr"
                    minLength="8"
                    required
                />
                <button type="button" aria-label="إظهار كلمة المرور" onClick={onTogglePassword}>
                    👁
                </button>
            </label>

            <label className="signup-terms" htmlFor="terms">
                <input id="terms" name="terms" type="checkbox" required />
                <span>
                    أوافق على <Link to="/terms">شروط الخدمة</Link> و{' '}
                    <Link to="/privacy-policy">سياسة الخصوصية</Link>.
                </span>
            </label>

            {authErrorMessage ? (
                <p className="auth-form-message auth-form-message--error" role="alert">
                    {authErrorMessage}
                </p>
            ) : null}

            {authSuccessMessage ? (
                <p className="auth-form-message auth-form-message--success" role="status">
                    {authSuccessMessage}
                </p>
            ) : null}

            <button className="signup-submit" type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'جاري إنشاء الحساب...' : 'إنشاء الحساب'}
            </button>
        </form>
    )
}

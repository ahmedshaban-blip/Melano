import { Link } from 'react-router-dom'

export function AuthCallbackErrorState({ errorMessage }) {
    return (
        <div className="auth-route-status">
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.5rem', padding: '2rem' }}>
                <p className="auth-form-message auth-form-message--error" role="alert" style={{ maxWidth: '480px', textAlign: 'center' }}>
                    {errorMessage}
                </p>
                <Link to="/login" className="login-submit" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 'auto', minWidth: '180px', padding: '0.75rem 1.5rem', borderRadius: 'var(--radius-lg)' }}>
                    العودة لتسجيل الدخول
                </Link>
            </div>
        </div>
    )
}

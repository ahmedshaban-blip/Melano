import { Link } from 'react-router-dom'

export function LoginSignupPrompt({ signupHref }) {
    return (
        <p className="login-signup-copy">
            جديد في ميلانو؟{' '}
            <Link to={signupHref}>
                إنشاء حساب
            </Link>
        </p>
    )
}

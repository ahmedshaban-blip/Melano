import { Link } from 'react-router-dom'

export function SignUpFooter({ loginHref }) {
    return (
        <footer className="signup-footer">
            <p>
                لديك حساب بالفعل؟{' '}
                <Link to={loginHref}>
                    تسجيل الدخول من هنا
                </Link>
            </p>
        </footer>
    )
}

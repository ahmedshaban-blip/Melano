import CopyrightNotice from '../../../../shared/ui/CopyrightNotice.jsx'

export function LoginFooter({ whatsappHref }) {
    return (
        <footer className="login-footer">
            <CopyrightNotice />
            <nav aria-label="روابط تسجيل الدخول المساعدة">
                {/* <Link to="/login">سياسة الخصوصية</Link> */}
                {/* <Link to="/login">شروط الخدمة</Link> */}
                <a href={whatsappHref} target="_blank" rel="noopener noreferrer">الدعم الفني</a>
            </nav>
        </footer>
    )
}

export function LoginRequiredModal({ onClose, onLoginRequested }) {
    return (
        <div className="login-required-window" role="presentation">
            <div className="login-required-window__backdrop" onClick={onClose} />
            <section className="login-required-window__panel" role="dialog" aria-modal="true" aria-labelledby="login-required-title">
                <button className="login-required-window__close" type="button" aria-label="إغلاق" onClick={onClose}>
                    ×
                </button>
                <span className="login-required-window__icon" aria-hidden="true">♡</span>
                <h2 id="login-required-title">تسجيل الدخول مطلوب</h2>
                <p>برجاء تسجيل الدخول لإتمام عمليتك</p>
                <button className="button button--primary" type="button" onClick={() => {
                    onClose()
                    onLoginRequested?.()
                }}>
                    تسجيل الدخول
                </button>
            </section>
        </div>
    )
}

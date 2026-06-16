import { Link } from 'react-router-dom'

const signupHeroImage =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuA9jovSkWbizZvMPxgAstaGENh67QqS_9Qc04BuWlUPB-oQuQzi6Qw3EMNyGNM--85KdX-C3URb3BOM3qTOIpBBHThiPu6UoMzK0QThPem6Q7rrp6kDvOQEIXUVz0GGkCfyFE85WqIm8JYx7aH1nETYFyhvQp3Ye9hc_ZlFDBOCHMoj-Uy5OiKKMGf5NVNxQ5JnUf03YcMlXn87Ias9sVEBEcvNjeT4fJqrC_FPbZGKYSmLI5TEIsgVcKpr7q05fnF4vxs5t7BFJ3k'

function GoogleIcon() {
  return (
    <svg className="signup-google-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        fill="#4285f4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill="#34a853"
      />
      <path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
        fill="#fbbc05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        fill="#ea4335"
      />
    </svg>
  )
}

export default function SignUpPage() {
  return (
    <main className="signup-page" dir="rtl">
      <div className="signup-mobile-logo">
        <Link to="/">MILANO</Link>
      </div>

      <section className="signup-visual" aria-label="عرض مستحضرات تجميل ميلانو الفاخرة">
        <img src={signupHeroImage} alt="عرض مستحضرات تجميل فاخرة بزجاجات مصل وغطاء ذهبي" />
        <div className="signup-visual__overlay" />
        <Link className="signup-visual__logo" to="/">
          MILANO
        </Link>
        <div className="signup-visual__copy">
          <h1>أناقة خالدة.</h1>
          <p>انضم إلى العالم الحصري لـ MILANO واختبر ذروة الحرفية الإيطالية في عالم التجميل.</p>
        </div>
      </section>

      <section className="signup-panel" aria-labelledby="signup-title">
        <div className="signup-card">
          <header className="signup-intro">
            <h2 id="signup-title">إنشاء حساب</h2>
            <p>ادخل إلى عالمنا الخاص. سجل لتبدأ رحلتك.</p>
          </header>

          <button className="signup-google-button" type="button">
            <GoogleIcon />
            <span>المتابعة باستخدام جوجل</span>
          </button>

          <div className="signup-divider">
            <span />
            <p>أو عبر البريد الإلكتروني</p>
            <span />
          </div>

          <form className="signup-form">
            <div className="signup-name-grid">
              <label className="signup-field" htmlFor="first-name">
                <span>الاسم الأول</span>
                <input id="first-name" name="firstName" placeholder="إنزو" type="text" />
              </label>

              <label className="signup-field" htmlFor="last-name">
                <span>اسم العائلة</span>
                <input id="last-name" name="lastName" placeholder="ميلانو" type="text" />
              </label>
            </div>

            <label className="signup-field" htmlFor="signup-email">
              <span>عنوان البريد الإلكتروني</span>
              <input
                id="signup-email"
                name="email"
                placeholder="example@milano.it"
                type="email"
                dir="ltr"
              />
            </label>

            <label className="signup-field signup-field--password" htmlFor="signup-password">
              <span>كلمة المرور</span>
              <input
                id="signup-password"
                name="password"
                placeholder="٨ رموز على الأقل"
                type="password"
                dir="ltr"
              />
              <button type="button" aria-label="إظهار كلمة المرور">
                👁
              </button>
            </label>

            <label className="signup-terms" htmlFor="terms">
              <input id="terms" name="terms" type="checkbox" />
              <span>
                أوافق على <Link to="/signup">شروط الخدمة</Link> و{' '}
                <Link to="/signup">سياسة الخصوصية</Link>.
              </span>
            </label>

            <button className="signup-submit" type="submit">
              إنشاء الحساب
            </button>
          </form>

          <footer className="signup-footer">
            <p>
              لديك حساب بالفعل؟ <Link to="/login">تسجيل الدخول من هنا</Link>
            </p>
          </footer>
        </div>
      </section>

      <div className="signup-background-decor" aria-hidden="true">
        <span />
        <span />
      </div>
    </main>
  )
}

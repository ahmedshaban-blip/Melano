import { useState, useEffect } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useSeo } from '../../../shared/hooks/useSeo.js'
import { useAuthSession } from '../hooks/useAuthSession.js'
import { isAdminUser, signInWithEmailPassword, signInWithGoogle } from '../services/authService.js'
import { getCustomerServiceWhatsApp } from '../../../shared/services/settingsService.js'
import { getFriendlyAuthErrorMessage } from '../utils/authErrors.js'
import { firstValidationError, validateLoginFields } from '../utils/authValidation.js'
import { buildAuthRedirectDestination } from '../utils/authRedirect.js'
import CopyrightNotice from '../../../shared/ui/CopyrightNotice.jsx'

function GoogleIcon() {
  return (
    <svg className="login-google-icon" viewBox="0 0 24 24" aria-hidden="true">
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
export default function LoginPage() {
  useSeo({
    title: 'تسجيل الدخول',
    noindex: true,
  })
  const navigate = useNavigate()
  const { isLoadingSession, user } = useAuthSession()
  const [searchParams] = useSearchParams()
  const returnTo = searchParams.get('returnTo') || ''
  const phone = searchParams.get('phone') || ''
  const [authErrorMessage, setAuthErrorMessage] = useState('')
  const [isPasswordVisible, setIsPasswordVisible] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [supportPhone, setSupportPhone] = useState('01013857887')

  useEffect(() => {
    if (!isLoadingSession && user) {
      const userIsAdmin = isAdminUser(user)
      const defaultPath = userIsAdmin ? '/admin' : '/account'
      const destination = buildAuthRedirectDestination(returnTo, phone, defaultPath, userIsAdmin)
      navigate(destination, { replace: true })
    }
  }, [isLoadingSession, user, returnTo, phone, navigate])

  useEffect(() => {
    getCustomerServiceWhatsApp()
      .then((phone) => setSupportPhone(phone || '01013857887'))
      .catch((err) => console.error('Failed to load support phone:', err))
  }, [])

  useEffect(() => {
    function handlePageShow(event) {
      if (event.persisted) {
        setIsSubmitting(false)
      }
    }
    window.addEventListener('pageshow', handlePageShow)
    return () => {
      window.removeEventListener('pageshow', handlePageShow)
    }
  }, [])

  function getWhatsAppPhone(rawPhone) {
    const cleaned = (rawPhone || '').replace(/\s+/g, '')
    if (cleaned.startsWith('0')) {
      return '2' + cleaned
    }
    return cleaned
  }

  async function submitLogin(event) {
    event.preventDefault()
    setAuthErrorMessage('')
    setIsSubmitting(true)

    const formFields = new FormData(event.currentTarget)
    const email = formFields.get('email')
    const password = formFields.get('password')

    const clientError = firstValidationError(validateLoginFields({ email, password }))
    if (clientError) {
      setAuthErrorMessage(clientError)
      setIsSubmitting(false)
      return
    }

    try {
      const signedInUser = await signInWithEmailPassword({ email, password })
      const userIsAdmin = isAdminUser(signedInUser)
      const defaultPath = userIsAdmin ? '/admin' : '/account'
      const destination = buildAuthRedirectDestination(returnTo, phone, defaultPath, userIsAdmin)
      navigate(destination)
    } catch (error) {
      setAuthErrorMessage(getFriendlyAuthErrorMessage(error))
    } finally {
      setIsSubmitting(false)
    }
  }

  async function submitGoogleLogin() {
    setAuthErrorMessage('')
    setIsSubmitting(true)

    try {
      const destination = buildAuthRedirectDestination(returnTo, phone, '/account')
      window.sessionStorage.setItem('melano_auth_return_to', destination)
      if (phone) window.sessionStorage.setItem('melano_auth_phone', phone)
      await signInWithGoogle()
    } catch (error) {
      setAuthErrorMessage(getFriendlyAuthErrorMessage(error))
      setIsSubmitting(false)
    }
  }

  return (
    <div className="login-page" dir="rtl">
      <header className="login-header">
        <Link className="login-logo" to="/">
          MELANO
        </Link>
      </header>
      <main className="login-main">
        <section className="login-visual" aria-label="أجواء ميلانو الفاخرة">
          <div className="login-visual__overlay" />
          <div className="login-visual__copy">
            <p>أهلاً بكِ في ميلانو</p>
            <h1>أعيدي تعريف معايير جمالكِ.</h1>
            <span aria-hidden="true" />
          </div>
        </section>

        <section className="login-panel" aria-labelledby="login-title">
          <div className="login-card">
            <div className="login-intro">
              <h2 id="login-title">مرحباً بعودتكِ</h2>
              <p>يرجى إدخال بيانات الاعتماد الخاصة بكِ للوصول إلى جناحكِ الفاخر.</p>
            </div>

            <button className="login-google-button" type="button" onClick={submitGoogleLogin} disabled={isSubmitting}>
              <GoogleIcon />
              <span>تسجيل الدخول بواسطة جوجل</span>
            </button>

            <div className="login-divider">
              <span />
              <p>أو بالبريد الإلكتروني</p>
              <span />
            </div>

            <form className="login-form" onSubmit={submitLogin}>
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
                  onClick={() => setIsPasswordVisible((currentVisibility) => !currentVisibility)}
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

            <p className="login-signup-copy">
              جديد في ميلانو؟{' '}
              <Link
                to={(() => {
                  const signupParams = new URLSearchParams()
                  if (returnTo) signupParams.set('returnTo', returnTo)
                  if (phone) signupParams.set('phone', phone)
                  const str = signupParams.toString()
                  return str ? `/signup?${str}` : '/signup'
                })()}
              >
                إنشاء حساب
              </Link>
            </p>
          </div>
        </section>
      </main>
      <footer className="login-footer">
        <CopyrightNotice />
        <nav aria-label="روابط تسجيل الدخول المساعدة">
          {/* <Link to="/login">سياسة الخصوصية</Link> */}
          {/* <Link to="/login">شروط الخدمة</Link> */}
          <a href={`https://wa.me/${getWhatsAppPhone(supportPhone)}`} target="_blank" rel="noopener noreferrer">الدعم الفني</a>
        </nav>
      </footer>
    </div>
  )
}

import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useSeo } from '../../../shared/hooks/useSeo.js'
import { useAuthSession } from '../hooks/useAuthSession.js'
import { useLoginPage } from '../hooks/useLoginPage.js'
import { useRedirectAuthenticatedUser } from '../hooks/useRedirectAuthenticatedUser.js'
import { useSupportPhone } from '../hooks/useSupportPhone.js'
import { getWhatsAppPhone } from '../utils/whatsappPhone.js'
import { buildSignupHref } from '../utils/authPageLinks.js'
import { LoginHeader } from '../components/login-page/LoginHeader.jsx'
import { LoginHero } from '../components/login-page/LoginHero.jsx'
import { LoginCard } from '../components/login-page/LoginCard.jsx'
import { LoginFooter } from '../components/login-page/LoginFooter.jsx'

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
  const [isPasswordVisible, setIsPasswordVisible] = useState(false)
  const supportPhone = useSupportPhone()
  const { authErrorMessage, isSubmitting, submitLogin, submitGoogleLogin } = useLoginPage({
    returnTo,
    phone,
    navigate,
  })

  useRedirectAuthenticatedUser({ isLoadingSession, user, returnTo, phone, navigate })

  return (
    <div className="login-page" dir="rtl">
      <LoginHeader />
      <main className="login-main">
        <LoginHero />
        <LoginCard
          authErrorMessage={authErrorMessage}
          isPasswordVisible={isPasswordVisible}
          isSubmitting={isSubmitting}
          onGoogleLogin={submitGoogleLogin}
          onSubmit={submitLogin}
          onTogglePassword={() => setIsPasswordVisible((currentVisibility) => !currentVisibility)}
          signupHref={buildSignupHref(returnTo, phone)}
        />
      </main>
      <LoginFooter whatsappHref={`https://wa.me/${getWhatsAppPhone(supportPhone)}`} />
    </div>
  )
}

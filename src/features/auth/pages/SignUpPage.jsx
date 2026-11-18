import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useSeo } from '../../../shared/hooks/useSeo.js'
import { useAuthSession } from '../hooks/useAuthSession.js'
import { useSignUpPage } from '../hooks/useSignUpPage.js'
import { useRedirectAuthenticatedUser } from '../hooks/useRedirectAuthenticatedUser.js'
import { buildLoginHref } from '../utils/authPageLinks.js'
import { SignUpVisual } from '../components/signup-page/SignUpVisual.jsx'
import { SignUpCard } from '../components/signup-page/SignUpCard.jsx'

export default function SignUpPage() {
  useSeo({
    title: 'إنشاء حساب جديد',
    noindex: true,
  })
  const navigate = useNavigate()
  const { isLoadingSession, user } = useAuthSession()
  const [searchParams] = useSearchParams()
  const returnTo = searchParams.get('returnTo') || ''
  const phone = searchParams.get('phone') || ''
  const [isPasswordVisible, setIsPasswordVisible] = useState(false)
  const { authErrorMessage, authSuccessMessage, isSubmitting, submitSignUp, submitGoogleSignUp } = useSignUpPage({
    returnTo,
    phone,
  })

  useRedirectAuthenticatedUser({ isLoadingSession, user, returnTo, phone, navigate })

  return (
    <main className="signup-page" dir="rtl">
      <div className="signup-mobile-logo">
        <Link to="/">MELANO</Link>
      </div>

      <SignUpVisual />

      <SignUpCard
        authErrorMessage={authErrorMessage}
        authSuccessMessage={authSuccessMessage}
        isPasswordVisible={isPasswordVisible}
        isSubmitting={isSubmitting}
        loginHref={buildLoginHref(returnTo, phone)}
        onGoogleSignUp={submitGoogleSignUp}
        onSubmit={submitSignUp}
        onTogglePassword={() => setIsPasswordVisible((currentVisibility) => !currentVisibility)}
      />

      <div className="signup-background-decor" aria-hidden="true">
        <span />
        <span />
      </div>
    </main>
  )
}

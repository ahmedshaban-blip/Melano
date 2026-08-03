import { useEffect, useState, useRef } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { currentUser, isAdminUser } from '../../services/authService.js'
import { supabase } from '../../lib/supabaseClient.js'
import { buildAuthRedirectDestination } from '../../utils/authRedirect.js'

// Track codes that are currently being processed or have been processed during the current app load
const processedCodes = new Set()

export default function AuthCallbackPage() {
    const navigate = useNavigate()
    const [errorMessage, setErrorMessage] = useState('')
    const processedRef = useRef(false)

    useEffect(() => {
        if (processedRef.current) return
        processedRef.current = true

        async function handleCallback() {
            try {
                const searchParams = new URLSearchParams(window.location.search)
                const hashParams = new URLSearchParams(window.location.hash.substring(1))

                const code = searchParams.get('code')
                const phoneFromQuery = searchParams.get('phone')
                const error = searchParams.get('error') || hashParams.get('error')
                const errorDescription = searchParams.get('error_description') || hashParams.get('error_description')

                // Immediately clean URL parameters to hide sensitive tokens/codes and prevent duplicate processing
                if (window.location.search || window.location.hash) {
                    window.history.replaceState({}, document.title, window.location.pathname)
                }

                if (error) {
                    throw new Error(errorDescription || 'Authentication failed')
                }

                if (code) {
                    if (processedCodes.has(code)) {
                        return
                    }
                    processedCodes.add(code)

                    const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code)
                    if (exchangeError) {
                        throw exchangeError
                    }
                }

                const authenticatedUser = await currentUser()
                if (!authenticatedUser) {
                    throw new Error('No active session found')
                }

                const returnTo = window.sessionStorage.getItem('melano_auth_return_to')
                const phoneFromStorage = window.sessionStorage.getItem('melano_auth_phone')
                window.sessionStorage.removeItem('melano_auth_return_to')
                window.sessionStorage.removeItem('melano_auth_phone')

                const phone = phoneFromQuery || phoneFromStorage
                const userIsAdmin = isAdminUser(authenticatedUser)
                const defaultPath = userIsAdmin ? '/admin' : '/account'
                const destination = buildAuthRedirectDestination(returnTo, phone, defaultPath, userIsAdmin)
                navigate(destination, { replace: true })
            } catch (err) {
                console.error('Auth callback error:', err)
                setErrorMessage('رابط تأكيد الحساب غير صالح أو انتهت صلاحيته. يرجى محاولة التسجيل أو تسجيل الدخول مرة أخرى.')
            }
        }

        handleCallback()
    }, [navigate])

    if (errorMessage) {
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

    return (
        <p className="auth-route-status">
            جاري تأكيد الحساب وإكمال تسجيل الدخول...
        </p>
    )
}


import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { currentUser, exchangeCodeForSession, isAdminUser } from '../services/authService.js'
import { buildAuthRedirectDestination } from '../utils/authRedirect.js'

// Track codes that are currently being processed or have been processed during the current app load
const processedCodes = new Set()

const CALLBACK_ERROR_MESSAGE = 'رابط تأكيد الحساب غير صالح أو انتهت صلاحيته. يرجى محاولة التسجيل أو تسجيل الدخول مرة أخرى.'

/**
 * Runs the OAuth/email-confirmation callback once: exchanges the code, resolves
 * the user, clears sensitive URL params, and redirects to the right destination.
 */
export function useAuthCallbackHandler() {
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

                    const { error: exchangeError } = await exchangeCodeForSession(code)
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
                setErrorMessage(CALLBACK_ERROR_MESSAGE)
            }
        }

        handleCallback()
    }, [navigate])

    return { errorMessage }
}

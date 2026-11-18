import { useEffect, useState } from 'react'
import { isAdminUser, signInWithEmailPassword } from '../services/authService.js'
import { getFriendlyAuthErrorMessage } from '../utils/authErrors.js'
import { firstValidationError, validateLoginFields } from '../utils/authValidation.js'
import { buildAuthRedirectDestination } from '../utils/authRedirect.js'
import { redirectToGoogleAuth } from '../utils/googleAuthRedirect.js'

/**
 * Owns the login page submit state: the error slot, the submitting flag (reset
 * on bfcache `pageshow`), and the email/password + Google submit handlers.
 */
export function useLoginPage({ returnTo, phone, navigate }) {
    const [authErrorMessage, setAuthErrorMessage] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)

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
            await redirectToGoogleAuth(returnTo, phone)
        } catch (error) {
            setAuthErrorMessage(getFriendlyAuthErrorMessage(error))
            setIsSubmitting(false)
        }
    }

    return { authErrorMessage, isSubmitting, submitLogin, submitGoogleLogin }
}

import { useEffect, useState } from 'react'
import { signUpWithEmailPassword } from '../services/authService.js'
import { getFriendlyAuthErrorMessage } from '../utils/authErrors.js'
import { redirectToGoogleAuth } from '../utils/googleAuthRedirect.js'

const SIGNUP_SUCCESS_MESSAGE = 'تم إنشاء الحساب. راجع بريدك الإلكتروني لتأكيد الحساب قبل تسجيل الدخول.'

/**
 * Owns the signup page submit state: the error/success slots, the submitting
 * flag (reset on bfcache `pageshow`), and the email/password + Google handlers.
 */
export function useSignUpPage({ returnTo, phone }) {
    const [authErrorMessage, setAuthErrorMessage] = useState('')
    const [authSuccessMessage, setAuthSuccessMessage] = useState('')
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

    async function submitSignUp(event) {
        event.preventDefault()
        const signUpForm = event.currentTarget
        setAuthErrorMessage('')
        setAuthSuccessMessage('')
        setIsSubmitting(true)

        const formFields = new FormData(signUpForm)
        const signUpFields = {
            firstName: formFields.get('firstName'),
            lastName: formFields.get('lastName'),
            email: formFields.get('email'),
            password: formFields.get('password'),
        }

        try {
            await signUpWithEmailPassword(signUpFields)
            setAuthSuccessMessage(SIGNUP_SUCCESS_MESSAGE)
            signUpForm.reset()
        } catch (error) {
            setAuthErrorMessage(getFriendlyAuthErrorMessage(error))
        } finally {
            setIsSubmitting(false)
        }
    }

    async function submitGoogleSignUp() {
        setAuthErrorMessage('')
        setAuthSuccessMessage('')
        setIsSubmitting(true)

        try {
            await redirectToGoogleAuth(returnTo, phone)
        } catch (error) {
            setAuthErrorMessage(getFriendlyAuthErrorMessage(error))
            setIsSubmitting(false)
        }
    }

    return {
        authErrorMessage,
        authSuccessMessage,
        isSubmitting,
        submitSignUp,
        submitGoogleSignUp,
    }
}

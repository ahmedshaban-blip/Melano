import { signInWithGoogle } from '../services/authService.js'
import { buildAuthRedirectDestination } from './authRedirect.js'

/**
 * Stores the post-OAuth destination (and phone, when present) in sessionStorage
 * then hands off to Google. The callback page reads these back after redirect.
 */
export async function redirectToGoogleAuth(returnTo, phone) {
    const destination = buildAuthRedirectDestination(returnTo, phone, '/account')
    window.sessionStorage.setItem('melano_auth_return_to', destination)
    if (phone) window.sessionStorage.setItem('melano_auth_phone', phone)
    await signInWithGoogle()
}

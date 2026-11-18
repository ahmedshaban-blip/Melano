import { useEffect } from 'react'
import { isAdminUser } from '../services/authService.js'
import { buildAuthRedirectDestination } from '../utils/authRedirect.js'

/**
 * Bounces an already-authenticated visitor away from a login/signup page using
 * the shared destination rules (admin vs customer, returnTo, phone).
 */
export function useRedirectAuthenticatedUser({ isLoadingSession, user, returnTo, phone, navigate }) {
    useEffect(() => {
        if (!isLoadingSession && user) {
            const userIsAdmin = isAdminUser(user)
            const defaultPath = userIsAdmin ? '/admin' : '/account'
            const destination = buildAuthRedirectDestination(returnTo, phone, defaultPath, userIsAdmin)
            navigate(destination, { replace: true })
        }
    }, [isLoadingSession, user, returnTo, phone, navigate])
}

/**
 * Builds a `/signup` link that preserves the incoming `returnTo`/`phone`.
 */
export function buildSignupHref(returnTo, phone) {
    const signupParams = new URLSearchParams()
    if (returnTo) signupParams.set('returnTo', returnTo)
    if (phone) signupParams.set('phone', phone)
    const str = signupParams.toString()
    return str ? `/signup?${str}` : '/signup'
}

/**
 * Builds a `/login` link that preserves the incoming `returnTo`/`phone`.
 */
export function buildLoginHref(returnTo, phone) {
    const loginParams = new URLSearchParams()
    if (returnTo) loginParams.set('returnTo', returnTo)
    if (phone) loginParams.set('phone', phone)
    const str = loginParams.toString()
    return str ? `/login?${str}` : '/login'
}

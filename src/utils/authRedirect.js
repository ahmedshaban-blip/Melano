/**
 * Utility to safely construct and format post-login redirect target URLs while preserving
 * query parameters such as `phone` and existing search parameters.
 *
 * @param {string|null} returnTo - The requested target URL (e.g. '/account', '/checkout/payment', etc.)
 * @param {string|null} phone - Incoming phone query parameter (e.g. '01012345678')
 * @param {string} [defaultPath='/account'] - Fallback route if returnTo is missing or invalid
 * @param {boolean} [isAdmin=false] - Whether the authenticated user is an admin
 * @returns {string} The normalized destination path with query parameters preserved
 */
export function buildAuthRedirectDestination(returnTo, phone, defaultPath = '/account', isAdmin = false) {
  const isValidReturnTo = Boolean(returnTo && typeof returnTo === 'string' && returnTo.startsWith('/') && !returnTo.startsWith('//'))
  const userIsAdmin = Boolean(isAdmin || defaultPath.startsWith('/admin'))

  let basePath = defaultPath
  if (userIsAdmin) {
    basePath = (isValidReturnTo && returnTo.startsWith('/admin')) ? returnTo : (defaultPath.startsWith('/admin') ? defaultPath : '/admin')
  } else {
    basePath = isValidReturnTo ? returnTo : defaultPath
  }

  try {
    const dummyOrigin = 'http://localhost'
    const url = new URL(basePath, dummyOrigin)

    // Extract existing phone or use provided phone parameter
    const existingPhone = url.searchParams.get('phone')
    const phoneToSet = (existingPhone || phone || '').trim()

    if (phoneToSet && !existingPhone) {
      url.searchParams.set('phone', phoneToSet)
    }

    return `${url.pathname}${url.search}${url.hash}`
  } catch {
    return userIsAdmin ? '/admin' : defaultPath
  }
}

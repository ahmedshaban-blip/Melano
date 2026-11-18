import {
    ALREADY_REGISTERED_MESSAGE,
    EMAIL_NOT_CONFIRMED_MESSAGE,
    INVALID_CREDENTIALS_MESSAGE,
    INVALID_EMAIL_MESSAGE,
    NETWORK_ERROR_MESSAGE,
    PASSWORD_MIN_LENGTH_FALLBACK_MESSAGE,
    RATE_LIMIT_MESSAGE,
    WEAK_PASSWORD_MESSAGE,
} from './authErrors.constants.js'

/**
 * Matches an auth error by its message text (substrings plus the dynamic
 * password-length hint). Returns '' when nothing matches so the caller can fall
 * back to the generic message.
 *
 * @param {string} message The raw error message to inspect.
 * @returns {string} The matching Arabic message, or '' when unmatched.
 */
export function authErrorMessageFromText(message) {
    const lowerMessage = message.toLowerCase()

    // Network Errors / Fetch Failures
    if (
        lowerMessage.includes('network error') ||
        lowerMessage.includes('fetch failed') ||
        lowerMessage.includes('failed to fetch') ||
        lowerMessage.includes('networkerror')
    ) {
        return NETWORK_ERROR_MESSAGE
    }

    // Password length restriction check:
    // e.g., "Password should be at least 6 characters" or "Password should be at least 8 characters"
    const passwordLengthMatch = message.match(/password should be at least (\d+) characters/i)
    if (passwordLengthMatch && passwordLengthMatch[1]) {
        return `كلمة المرور يجب أن تكون ${passwordLengthMatch[1]} أحرف على الأقل`
    }

    if (lowerMessage.includes('password should be at least')) {
        return PASSWORD_MIN_LENGTH_FALLBACK_MESSAGE
    }

    // Common substring matches
    if (lowerMessage.includes('invalid login credentials') || lowerMessage.includes('invalid credentials')) {
        return INVALID_CREDENTIALS_MESSAGE
    }
    if (
        lowerMessage.includes('already registered') ||
        lowerMessage.includes('already exists') ||
        lowerMessage.includes('user_already_exists')
    ) {
        return ALREADY_REGISTERED_MESSAGE
    }
    if (lowerMessage.includes('email not confirmed') || lowerMessage.includes('confirm your email')) {
        return EMAIL_NOT_CONFIRMED_MESSAGE
    }
    if (
        lowerMessage.includes('invalid email') ||
        lowerMessage.includes('email address is invalid') ||
        (lowerMessage.includes('email address') && lowerMessage.includes('is invalid')) ||
        lowerMessage.includes('is invalid')
    ) {
        return INVALID_EMAIL_MESSAGE
    }
    if (
        lowerMessage.includes('too many requests') ||
        lowerMessage.includes('rate limit') ||
        lowerMessage.includes('rate_limit') ||
        lowerMessage.includes('security purposes') ||
        lowerMessage.includes('once every')
    ) {
        return RATE_LIMIT_MESSAGE
    }
    if (lowerMessage.includes('weak password')) {
        return WEAK_PASSWORD_MESSAGE
    }

    return ''
}

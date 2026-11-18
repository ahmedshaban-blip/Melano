import {
    AUTH_ERROR_CODE_MESSAGES,
    DEFAULT_AUTH_ERROR_MESSAGE,
    RATE_LIMIT_MESSAGE,
} from './authErrors.constants.js'
import { authErrorMessageFromText } from './authErrorsText.js'

/**
 * Translates Supabase authentication errors into user-friendly Arabic messages.
 * Logs the original error details to the console for internal tracking.
 *
 * @param {any} error The error object caught from Supabase Auth operations
 * @returns {string} User-friendly Arabic error message
 */
export function getFriendlyAuthErrorMessage(error) {
    // Console logging the original technical error for internal tracking (Requirement 4)
    console.error('Original Auth Error:', error)

    if (!error) {
        return DEFAULT_AUTH_ERROR_MESSAGE
    }

    // Extract relevant error properties
    const message = error.message || ''
    const code = error.code || ''
    const status = Number(error.status || error.statusCode || 0)

    // 1. Match by error.code (most stable and precise)
    if (code && AUTH_ERROR_CODE_MESSAGES[code]) {
        return AUTH_ERROR_CODE_MESSAGES[code]
    }

    // 2. Match by error.status (e.g. rate limit HTTP 429)
    if (status === 429) {
        return RATE_LIMIT_MESSAGE
    }

    // 3. Match by message/substrings (regex and keyword check for wider compatibility)
    return authErrorMessageFromText(message) || DEFAULT_AUTH_ERROR_MESSAGE
}

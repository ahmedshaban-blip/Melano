import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { getFriendlyAuthErrorMessage } from './authErrors.js'

describe('getFriendlyAuthErrorMessage', () => {
  let consoleErrorSpy

  beforeEach(() => {
    // Spy and mock console.error to keep test output clean
    consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  afterEach(() => {
    consoleErrorSpy.mockRestore()
  })

  it('logs the original error to console.error', () => {
    const originalError = new Error('Some technical error')
    getFriendlyAuthErrorMessage(originalError)
    expect(consoleErrorSpy).toHaveBeenCalledWith('Original Auth Error:', originalError)
  })

  it('returns default fallback message when error is null or undefined', () => {
    expect(getFriendlyAuthErrorMessage(null)).toBe('حدث خطأ ما، حاول مرة أخرى')
    expect(getFriendlyAuthErrorMessage(undefined)).toBe('حدث خطأ ما، حاول مرة أخرى')
  })

  // Test Code Matching
  describe('Matching by error.code', () => {
    it('handles invalid_credentials', () => {
      const err = { code: 'invalid_credentials', message: 'Invalid credentials message' }
      expect(getFriendlyAuthErrorMessage(err)).toBe('البريد الإلكتروني أو كلمة المرور غير صحيحة')
    })

    it('handles email_exists', () => {
      const err = { code: 'email_exists', message: 'User already exists message' }
      expect(getFriendlyAuthErrorMessage(err)).toBe('هذا البريد الإلكتروني مسجل مسبقًا، جرّب تسجيل الدخول')
    })

    it('handles email_not_confirmed', () => {
      const err = { code: 'email_not_confirmed', message: 'Please confirm your email' }
      expect(getFriendlyAuthErrorMessage(err)).toBe('يرجى تفعيل بريدك الإلكتروني أولاً عبر الرابط المرسل إليك')
    })

    it('handles weak_password', () => {
      const err = { code: 'weak_password', message: 'Password is too weak' }
      expect(getFriendlyAuthErrorMessage(err)).toBe('كلمة المرور ضعيفة، استخدم مزيجًا من الأحرف والأرقام')
    })

    it('handles invalid_email', () => {
      const err = { code: 'invalid_email', message: 'Email address is invalid' }
      expect(getFriendlyAuthErrorMessage(err)).toBe('صيغة البريد الإلكتروني غير صحيحة')
    })

    it('handles over_email_send_rate_limit', () => {
      const err = { code: 'over_email_send_rate_limit', message: 'Rate limit exceeded' }
      expect(getFriendlyAuthErrorMessage(err)).toBe('تم تجاوز عدد المحاولات حالياً، برجاء التسجيل عن طريق Google أو التواصل مع خدمة العملاء')
    })
  })

  // Test Status Matching
  describe('Matching by error.status / statusCode', () => {
    it('handles status 429 as rate limit error', () => {
      const err = { status: 429, message: 'Too many requests' }
      expect(getFriendlyAuthErrorMessage(err)).toBe('تم تجاوز عدد المحاولات حالياً، برجاء التسجيل عن طريق Google أو التواصل مع خدمة العملاء')
    })

    it('handles statusCode 429 as rate limit error', () => {
      const err = { statusCode: 429, message: 'Too many requests' }
      expect(getFriendlyAuthErrorMessage(err)).toBe('تم تجاوز عدد المحاولات حالياً، برجاء التسجيل عن طريق Google أو التواصل مع خدمة العملاء')
    })
  })

  // Test Substring / Message Matching
  describe('Matching by message substrings', () => {
    it('handles invalid login credentials substring in message', () => {
      const err = { message: 'Invalid login credentials' }
      expect(getFriendlyAuthErrorMessage(err)).toBe('البريد الإلكتروني أو كلمة المرور غير صحيحة')
    })

    it('handles user already registered / exists substring in message', () => {
      expect(getFriendlyAuthErrorMessage({ message: 'User already registered' })).toBe(
        'هذا البريد الإلكتروني مسجل مسبقًا، جرّب تسجيل الدخول'
      )
      expect(getFriendlyAuthErrorMessage({ message: 'user already exists' })).toBe(
        'هذا البريد الإلكتروني مسجل مسبقًا، جرّب تسجيل الدخول'
      )
    })

    it('handles email not confirmed / confirm your email in message', () => {
      expect(getFriendlyAuthErrorMessage({ message: 'Email not confirmed' })).toBe(
        'يرجى تفعيل بريدك الإلكتروني أولاً عبر الرابط المرسل إليك'
      )
    })

    it('handles network errors', () => {
      expect(getFriendlyAuthErrorMessage({ message: 'TypeError: Failed to fetch' })).toBe(
        'تعذر الاتصال بالخادم، تأكد من اتصالك بالإنترنت'
      )
      expect(getFriendlyAuthErrorMessage({ message: 'NetworkError when attempting to fetch resource' })).toBe(
        'تعذر الاتصال بالخادم، تأكد من اتصالك بالإنترنت'
      )
    })

    it('handles weak password substring in message', () => {
      expect(getFriendlyAuthErrorMessage({ message: 'Weak password: must have at least 1 number' })).toBe(
        'كلمة المرور ضعيفة، استخدم مزيجًا من الأحرف والأرقام'
      )
    })

    it('handles rate limit substring in message', () => {
      expect(getFriendlyAuthErrorMessage({ message: 'rate limit exceeded' })).toBe(
        'تم تجاوز عدد المحاولات حالياً، برجاء التسجيل عن طريق Google أو التواصل مع خدمة العملاء'
      )
      expect(getFriendlyAuthErrorMessage({ message: 'For security purposes, you can only request this once every 60 seconds.' })).toBe(
        'تم تجاوز عدد المحاولات حالياً، برجاء التسجيل عن طريق Google أو التواصل مع خدمة العملاء'
      )
    })

    it('handles dynamic email address is invalid error messages from Supabase', () => {
      expect(getFriendlyAuthErrorMessage({ message: 'Email address "test@gmail.com" is invalid' })).toBe(
        'صيغة البريد الإلكتروني غير صحيحة'
      )
    })
  })

  // Test Dynamic Password Length Extraction
  describe('Dynamic password length extraction', () => {
    it('extracts password minimum length dynamically if present in message', () => {
      const err = { message: 'Password should be at least 6 characters' }
      expect(getFriendlyAuthErrorMessage(err)).toBe('كلمة المرور يجب أن تكون 6 أحرف على الأقل')

      const err8 = { message: 'Password should be at least 10 characters' }
      expect(getFriendlyAuthErrorMessage(err8)).toBe('كلمة المرور يجب أن تكون 10 أحرف على الأقل')
    })

    it('falls back to 8 characters if message has no number but contains password requirement indicator', () => {
      const err = { message: 'Password should be at least some characters' }
      expect(getFriendlyAuthErrorMessage(err)).toBe('كلمة المرور يجب أن تكون 8 رموز على الأقل')
    })
  })

  // Test Default Fallback
  it('returns default fallback message for completely unknown error', () => {
    const err = { message: 'Unknown error occurred', code: 'completely_unknown_code' }
    expect(getFriendlyAuthErrorMessage(err)).toBe('حدث خطأ ما، حاول مرة أخرى')
  })
})

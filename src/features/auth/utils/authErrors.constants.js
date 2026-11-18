export const RATE_LIMIT_MESSAGE = 'تم تجاوز عدد المحاولات حالياً، برجاء التسجيل عن طريق Google أو التواصل مع خدمة العملاء'

export const DEFAULT_AUTH_ERROR_MESSAGE = 'حدث خطأ ما، حاول مرة أخرى'

export const NETWORK_ERROR_MESSAGE = 'تعذر الاتصال بالخادم، تأكد من اتصالك بالإنترنت'

export const INVALID_CREDENTIALS_MESSAGE = 'البريد الإلكتروني أو كلمة المرور غير صحيحة'

export const ALREADY_REGISTERED_MESSAGE = 'هذا البريد الإلكتروني مسجل مسبقًا، جرّب تسجيل الدخول'

export const EMAIL_NOT_CONFIRMED_MESSAGE = 'يرجى تفعيل بريدك الإلكتروني أولاً عبر الرابط المرسل إليك'

export const WEAK_PASSWORD_MESSAGE = 'كلمة المرور ضعيفة، استخدم مزيجًا من الأحرف والأرقام'

export const INVALID_EMAIL_MESSAGE = 'صيغة البريد الإلكتروني غير صحيحة'

export const PASSWORD_MIN_LENGTH_FALLBACK_MESSAGE = 'كلمة المرور يجب أن تكون 8 رموز على الأقل'

// Messages keyed by the stable and precise Supabase error `code`.
export const AUTH_ERROR_CODE_MESSAGES = {
    invalid_credentials: INVALID_CREDENTIALS_MESSAGE,
    email_exists: ALREADY_REGISTERED_MESSAGE,
    email_not_confirmed: EMAIL_NOT_CONFIRMED_MESSAGE,
    weak_password: WEAK_PASSWORD_MESSAGE,
    invalid_email: INVALID_EMAIL_MESSAGE,
    over_email_send_rate_limit: RATE_LIMIT_MESSAGE,
    over_request_rate_limit: RATE_LIMIT_MESSAGE,
    over_sms_send_rate_limit: RATE_LIMIT_MESSAGE,
    user_already_exists: ALREADY_REGISTERED_MESSAGE,
    rate_limit: RATE_LIMIT_MESSAGE,
}

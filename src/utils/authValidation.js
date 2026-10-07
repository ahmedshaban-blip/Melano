const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateEmail(email) {
  const value = String(email || '').trim()
  if (!value) return 'يرجى إدخال البريد الإلكتروني.'
  if (!EMAIL_PATTERN.test(value)) return 'صيغة البريد الإلكتروني غير صحيحة'
  return ''
}

export function validatePassword(password, { minLength = 8 } = {}) {
  const value = String(password || '')
  if (!value) return 'يرجى إدخال كلمة المرور.'
  if (value.length < minLength) return `كلمة المرور يجب أن تكون ${minLength} رموز على الأقل`
  return ''
}

export function validateLoginFields({ email, password }) {
  return {
    email: validateEmail(email),
    password: validatePassword(password, { minLength: 1 }) || (String(password || '') ? '' : 'يرجى إدخال كلمة المرور.'),
  }
}

export function validateSignupFields({ firstName, lastName, email, password, termsAccepted }) {
  return {
    firstName: String(firstName || '').trim() ? '' : 'يرجى إدخال الاسم الأول.',
    lastName: String(lastName || '').trim() ? '' : 'يرجى إدخال اسم العائلة.',
    email: validateEmail(email),
    password: validatePassword(password, { minLength: 8 }),
    terms: termsAccepted ? '' : 'يجب الموافقة على شروط الخدمة وسياسة الخصوصية.',
  }
}

export function firstValidationError(errors) {
  return Object.values(errors || {}).find(Boolean) || ''
}

/**
 * Translates Supabase authentication errors into user-friendly Arabic messages.
 * Logs the original error details to the console for internal tracking.
 * 
 * @param {any} error The error object caught from Supabase Auth operations
 * @returns {string} User-friendly Arabic error message
 */
export function getFriendlyAuthErrorMessage(error) {
  // Console logging the original technical error for internal tracking (Requirement 4)
  console.error("Original Auth Error:", error);

  if (!error) {
    return "حدث خطأ ما، حاول مرة أخرى";
  }

  // Extract relevant error properties
  const message = error.message || "";
  const code = error.code || "";
  const status = Number(error.status || error.statusCode || 0);

  const rateLimitMessage = "تم تجاوز عدد المحاولات حالياً، برجاء التسجيل عن طريق Google أو التواصل مع خدمة العملاء";

  // 1. Match by error.code (most stable and precise)
  const codeMap = {
    'invalid_credentials': "البريد الإلكتروني أو كلمة المرور غير صحيحة",
    'email_exists': "هذا البريد الإلكتروني مسجل مسبقًا، جرّب تسجيل الدخول",
    'email_not_confirmed': "يرجى تفعيل بريدك الإلكتروني أولاً عبر الرابط المرسل إليك",
    'weak_password': "كلمة المرور ضعيفة، استخدم مزيجًا من الأحرف والأرقام",
    'invalid_email': "صيغة البريد الإلكتروني غير صحيحة",
    'over_email_send_rate_limit': rateLimitMessage,
    'over_request_rate_limit': rateLimitMessage,
    'over_sms_send_rate_limit': rateLimitMessage,
    'user_already_exists': "هذا البريد الإلكتروني مسجل مسبقًا، جرّب تسجيل الدخول",
    'rate_limit': rateLimitMessage
  };

  if (code && codeMap[code]) {
    return codeMap[code];
  }

  // 2. Match by error.status (e.g. rate limit HTTP 429)
  if (status === 429) {
    return rateLimitMessage;
  }

  // 3. Match by message/substrings (regex and keyword check for wider compatibility)
  const lowerMessage = message.toLowerCase();

  // Network Errors / Fetch Failures
  if (
    lowerMessage.includes("network error") ||
    lowerMessage.includes("fetch failed") ||
    lowerMessage.includes("failed to fetch") ||
    lowerMessage.includes("networkerror")
  ) {
    return "تعذر الاتصال بالخادم، تأكد من اتصالك بالإنترنت";
  }

  // Password length restriction check:
  // e.g., "Password should be at least 6 characters" or "Password should be at least 8 characters"
  const passwordLengthMatch = message.match(/password should be at least (\d+) characters/i);
  if (passwordLengthMatch && passwordLengthMatch[1]) {
    return `كلمة المرور يجب أن تكون ${passwordLengthMatch[1]} أحرف على الأقل`;
  }
  
  if (lowerMessage.includes("password should be at least")) {
    return "كلمة المرور يجب أن تكون 8 رموز على الأقل";
  }

  // Common substring matches
  if (lowerMessage.includes("invalid login credentials") || lowerMessage.includes("invalid credentials")) {
    return "البريد الإلكتروني أو كلمة المرور غير صحيحة";
  }
  if (
    lowerMessage.includes("already registered") ||
    lowerMessage.includes("already exists") ||
    lowerMessage.includes("user_already_exists")
  ) {
    return "هذا البريد الإلكتروني مسجل مسبقًا، جرّب تسجيل الدخول";
  }
  if (lowerMessage.includes("email not confirmed") || lowerMessage.includes("confirm your email")) {
    return "يرجى تفعيل بريدك الإلكتروني أولاً عبر الرابط المرسل إليك";
  }
  if (
    lowerMessage.includes("invalid email") ||
    lowerMessage.includes("email address is invalid") ||
    (lowerMessage.includes("email address") && lowerMessage.includes("is invalid")) ||
    lowerMessage.includes("is invalid")
  ) {
    return "صيغة البريد الإلكتروني غير صحيحة";
  }
  if (
    lowerMessage.includes("too many requests") ||
    lowerMessage.includes("rate limit") ||
    lowerMessage.includes("rate_limit") ||
    lowerMessage.includes("security purposes") ||
    lowerMessage.includes("once every")
  ) {
    return rateLimitMessage;
  }
  if (lowerMessage.includes("weak password")) {
    return "كلمة المرور ضعيفة، استخدم مزيجًا من الأحرف والأرقام";
  }

  // Fallback default message for unknown errors
  return "حدث خطأ ما، حاول مرة أخرى";
}

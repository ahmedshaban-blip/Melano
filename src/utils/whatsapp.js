const WHATSAPP_PHONE_PATTERN = /^\d{8,15}$/

export function normalizeWhatsAppPhone(value) {
  const phone = String(value ?? '').replace(/[^\d]/g, '')
  return WHATSAPP_PHONE_PATTERN.test(phone) ? phone : null
}

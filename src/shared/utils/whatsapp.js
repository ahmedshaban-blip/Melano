const WHATSAPP_PHONE_PATTERN = /^\d{8,15}$/

export function normalizeWhatsAppPhone(value) {
  let phone = String(value ?? '').replace(/[^\d]/g, '')
  if (phone.startsWith('00')) {
    phone = phone.substring(2)
  } else if (phone.startsWith('0')) {
    phone = '2' + phone
  }
  return WHATSAPP_PHONE_PATTERN.test(phone) ? phone : null
}

export function getWhatsAppPhone(rawPhone) {
  const cleaned = (rawPhone || '').replace(/\s+/g, '')
  if (cleaned.startsWith('0')) {
    return '2' + cleaned
  }
  return cleaned
}

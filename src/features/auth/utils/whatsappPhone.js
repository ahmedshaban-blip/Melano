/**
 * Normalizes a support phone into the international form WhatsApp expects:
 * a local `0` prefix becomes `2` (Egypt) so `01...` -> `201...`.
 */
export function getWhatsAppPhone(rawPhone) {
    const cleaned = (rawPhone || '').replace(/\s+/g, '')
    if (cleaned.startsWith('0')) {
        return '2' + cleaned
    }
    return cleaned
}

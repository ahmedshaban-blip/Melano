export const AVAILABILITY_STATUS_MAP = {
    new: 'جديد',
    contacted: 'تم التواصل',
    available: 'تم التوفير',
    closed: 'مغلق',
}

export const AVAILABILITY_STATUS_REVERSE_MAP = {
    'جديد': 'new',
    'تم التواصل': 'contacted',
    'تم التوفير': 'available',
    'مغلق': 'closed',
}

export function normalizeStatusEnum(status) {
    if (!status) return 'new'
    if (AVAILABILITY_STATUS_MAP[status]) return status
    return AVAILABILITY_STATUS_REVERSE_MAP[status] || status
}

export function getStatusArabicLabel(status) {
    const normalized = normalizeStatusEnum(status)
    return AVAILABILITY_STATUS_MAP[normalized] || status || 'جديد'
}

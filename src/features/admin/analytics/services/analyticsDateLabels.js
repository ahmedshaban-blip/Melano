/**
 * Chart axis label formatting for analytics trends.
 *
 * Trend buckets are keyed by these labels, so the key doubles as the
 * accumulator id — labels must stay stable and unique per bucket.
 *
 * @module services/analyticsDateLabels
 */

// Arabic Month Names
const ARABIC_MONTHS = [
    'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
    'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
]

/**
 * Formats a bucket date for the sales/order trend charts.
 * @param {Date} date
 * @param {'day'|'month'} formatType
 * @returns {string} Empty string for unsupported format types.
 */
export function formatDateKey(date, formatType) {
    if (formatType === 'day') {
        return new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'short' }).format(date)
    } else if (formatType === 'month') {
        const monthIndex = date.getMonth()
        const year = date.getFullYear()
        return `${ARABIC_MONTHS[monthIndex]} ${year}`
    }
    return ''
}

import { formatArabicDate } from '../constants.js'

export const PERIOD_PRESET_LABELS = {
  all: 'جميع الأوقات',
  '7-days': 'آخر 7 أيام',
  '30-days': 'آخر 30 يوماً',
  year: 'السنة الحالية',
}

export const MISSING_START_DATE_MESSAGE = 'يرجى تحديد تاريخ البدء للفترة المخصصة.'

/**
 * @param {{ timePeriod: string, appliedCustomStart: string | null, appliedCustomEnd: string | null }} period
 * @returns {string} The human label shown in the dashboard header badge.
 */
export function getPeriodLabel({ timePeriod, appliedCustomStart, appliedCustomEnd }) {
  if (PERIOD_PRESET_LABELS[timePeriod]) return PERIOD_PRESET_LABELS[timePeriod]

  if (timePeriod === 'custom' && appliedCustomStart) {
    if (appliedCustomEnd) {
      return `${formatArabicDate(appliedCustomStart)} - ${formatArabicDate(appliedCustomEnd)}`
    }
    return `منذ ${formatArabicDate(appliedCustomStart)}`
  }

  return 'تحديد الفترة'
}

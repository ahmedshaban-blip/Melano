/**
 * Analytics period label helpers. Extracted so `useAnalyticsData` stays a thin
 * state/effect hook.
 *
 * @module hooks/analyticsPeriodLabel
 */

export function formatArabicDate(dateStr) {
  if (!dateStr) return ''
  try {
    return new Intl.DateTimeFormat('ar-EG', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(new Date(dateStr))
  } catch {
    return dateStr
  }
}

export function getPeriodLabel(timePeriod, appliedCustomStart, appliedCustomEnd) {
  if (timePeriod === 'all') return 'جميع الأوقات'
  if (timePeriod === '7-days') return 'آخر 7 أيام'
  if (timePeriod === '30-days') return 'آخر 30 يوماً'
  if (timePeriod === 'year') return 'السنة الحالية'
  if (timePeriod === 'custom' && appliedCustomStart) {
    if (appliedCustomEnd) {
      return `${formatArabicDate(appliedCustomStart)} - ${formatArabicDate(appliedCustomEnd)}`
    }
    return `منذ ${formatArabicDate(appliedCustomStart)}`
  }
  return 'تحديد الفترة'
}

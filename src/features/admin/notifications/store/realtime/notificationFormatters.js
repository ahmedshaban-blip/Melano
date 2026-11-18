/**
 * Notification display formatters. Pure helpers shared by the realtime store so
 * the provider stays a thin composition.
 *
 * @module store/realtime/notificationFormatters
 */

export function formatPreciseArabicDate(dateInput) {
  if (!dateInput) return 'الآن'

  try {
    return new Intl.DateTimeFormat('ar-EG', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date(dateInput))
  } catch {
    return String(dateInput)
  }
}

export function getRelativeTimeString(dateInput) {
  if (!dateInput) return 'الآن'
  try {
    const date = new Date(dateInput)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)

    if (diffMins < 1) return 'الآن'
    if (diffMins === 1) return 'منذ دقيقة'
    if (diffMins === 2) return 'منذ دقيقتين'
    if (diffMins < 11) return `منذ ${diffMins} دقائق`
    if (diffMins < 60) return `منذ ${diffMins} دقيقة`

    const diffHours = Math.floor(diffMins / 60)
    if (diffHours === 1) return 'منذ ساعة'
    if (diffHours === 2) return 'منذ ساعتين'
    if (diffHours < 11) return `منذ ${diffHours} ساعات`
    if (diffHours < 24) return `منذ ${diffHours} ساعة`

    const diffDays = Math.floor(diffHours / 24)
    if (diffDays === 1) return 'منذ يوم'
    if (diffDays === 2) return 'منذ يومين'
    return `منذ ${diffDays} أيام`
  } catch {
    return 'الآن'
  }
}

export function mapDbNotificationToActivity(n) {
  return {
    id: n.activity_id,
    dbId: n.id,
    title: n.title,
    desc: n.desc_content,
    type: n.type,
    time: getRelativeTimeString(n.created_at),
    timestamp: new Date(n.created_at),
    absoluteTime: formatPreciseArabicDate(n.created_at),
    isNew: false,
    isRead: n.is_read
  }
}

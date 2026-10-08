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

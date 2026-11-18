export function formatRelativeTime(dateInput) {
    if (!dateInput) return 'الآن'
    const date = new Date(dateInput)
    const now = new Date()
    const diffMs = now - date
    const diffSec = Math.floor(diffMs / 1000)
    const diffMin = Math.floor(diffSec / 60)
    const diffHour = Math.floor(diffMin / 60)
    const diffDay = Math.floor(diffHour / 24)

    if (diffSec < 60) {
        return 'الآن'
    } else if (diffMin < 60) {
        if (diffMin === 1) return 'منذ دقيقة'
        if (diffMin === 2) return 'منذ دقيقتين'
        if (diffMin >= 3 && diffMin <= 10) return `منذ ${diffMin} دقائق`
        return `منذ ${diffMin} دقيقة`
    } else if (diffHour < 24) {
        if (diffHour === 1) return 'منذ ساعة'
        if (diffHour === 2) return 'منذ ساعتين'
        if (diffHour >= 3 && diffHour <= 10) return `منذ ${diffHour} ساعات`
        return `منذ ${diffHour} ساعة`
    } else if (diffDay < 30) {
        if (diffDay === 1) return 'أمس'
        if (diffDay === 2) return 'منذ يومين'
        if (diffDay >= 3 && diffDay <= 10) return `منذ ${diffDay} أيام`
        return `منذ ${diffDay} يوم`
    } else {
        return date.toLocaleDateString('ar-EG', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        })
    }
}

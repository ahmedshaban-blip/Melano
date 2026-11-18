import { getLocalDateKey, getLocalMonthKey } from './dateHelpers.js'

export function weekChartPoints(now) {
    const points = []
    for (let i = 6; i >= 0; i--) {
        const d = new Date()
        d.setDate(now.getDate() - i)
        d.setHours(0, 0, 0, 0)
        const label = d.toLocaleDateString('ar-EG', { weekday: 'long' })
        const shortLabel = d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' })
        points.push({
            key: getLocalDateKey(d),
            label: label,
            shortLabel: shortLabel,
            amount: 0,
        })
    }
    return points
}

export function monthChartPoints(now) {
    const points = []
    for (let i = 29; i >= 0; i--) {
        const d = new Date()
        d.setDate(now.getDate() - i)
        d.setHours(0, 0, 0, 0)
        const label = d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' })
        points.push({
            key: getLocalDateKey(d),
            label: label,
            shortLabel: label,
            amount: 0,
        })
    }
    return points
}

export function yearChartPoints(now) {
    const points = []
    const currentYear = now.getFullYear()
    for (let m = 0; m < 12; m++) {
        const d = new Date(currentYear, m, 1)
        const label = d.toLocaleDateString('ar-EG', { month: 'long' })
        points.push({
            key: getLocalMonthKey(d),
            label: label,
            shortLabel: label,
            amount: 0,
        })
    }
    return points
}

import { dateDaysAgo } from './dateRange.js'

export function getPeriodWindow(period, customStart = null, customEnd = null) {
    const now = new Date()
    let startDate = null
    let endDate = now

    if (period === '7-days') {
        startDate = dateDaysAgo(7)
    } else if (period === '30-days') {
        startDate = dateDaysAgo(30)
    } else if (period === 'year') {
        startDate = new Date(now.getFullYear(), 0, 1)
    } else if (period === 'custom' && customStart) {
        startDate = new Date(customStart)
        if (customEnd) {
            const end = new Date(customEnd)
            end.setHours(23, 59, 59, 999)
            endDate = end
        }
    }

    return { startDate, endDate }
}

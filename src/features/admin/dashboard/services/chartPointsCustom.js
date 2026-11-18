import { getLocalDateKey, getLocalMonthKey } from './dateHelpers.js'

export function customRangeChartPoints(now, customStart, customEnd) {
    const points = []
    const start = new Date(customStart)
    const end = customEnd ? new Date(customEnd) : now
    start.setHours(0, 0, 0, 0)
    end.setHours(23, 59, 59, 999)

    const diffTime = Math.abs(end - start)
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

    if (diffDays <= 31) {
        const temp = new Date(start)
        while (temp <= end) {
            const label = temp.toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' })
            points.push({
                key: getLocalDateKey(temp),
                label: label,
                shortLabel: label,
                amount: 0,
            })
            temp.setDate(temp.getDate() + 1)
        }
    } else {
        const temp = new Date(start)
        while (temp <= end) {
            const label = temp.toLocaleDateString('ar-EG', { year: 'numeric', month: 'long' })
            const key = getLocalMonthKey(temp)
            if (!points.some(p => p.key === key)) {
                points.push({
                    key: key,
                    label: label,
                    shortLabel: label,
                    amount: 0,
                })
            }
            temp.setMonth(temp.getMonth() + 1)
        }
    }

    return points
}

export function allTimeChartPoints(now, orders) {
    const points = []
    // 'all' -> Last 6 months or since first order, whichever is older
    let startDate = new Date()
    startDate.setMonth(startDate.getMonth() - 5)
    if (orders.length > 0) {
        const oldestOrderDate = new Date(orders[orders.length - 1].placed_at)
        if (oldestOrderDate < startDate) {
            startDate = oldestOrderDate
        }
    }
    startDate.setDate(1)
    startDate.setHours(0, 0, 0, 0)

    const temp = new Date(startDate)
    while (temp <= now) {
        const label = temp.toLocaleDateString('ar-EG', { year: 'numeric', month: 'long' })
        const key = getLocalMonthKey(temp)
        points.push({
            key: key,
            label: label,
            shortLabel: label,
            amount: 0,
        })
        temp.setMonth(temp.getMonth() + 1)
    }

    return points
}

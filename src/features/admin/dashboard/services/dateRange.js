export function dateDaysAgo(days) {
    const date = new Date()
    date.setDate(date.getDate() - days)
    return date
}

export function valuesInsidePeriod(records, dateField, startDate, endDate) {
    return records.filter((record) => {
        const recordDate = new Date(record[dateField])
        return recordDate >= startDate && recordDate < endDate
    })
}

export function getPeriodRanges(period, customStart = null, customEnd = null) {
    const now = new Date()
    let currentStart, currentEnd, previousStart, previousEnd

    currentEnd = now
    if (period === '7-days') {
        currentStart = dateDaysAgo(7)
        previousEnd = currentStart
        previousStart = dateDaysAgo(14)
    } else if (period === '30-days') {
        currentStart = dateDaysAgo(30)
        previousEnd = currentStart
        previousStart = dateDaysAgo(60)
    } else if (period === 'year') {
        const currentYear = now.getFullYear()
        currentStart = new Date(currentYear, 0, 1)
        previousEnd = new Date(currentYear - 1, 11, 31, 23, 59, 59)
        previousStart = new Date(currentYear - 1, 0, 1)
    } else if (period === 'custom' && customStart) {
        currentStart = new Date(customStart)
        if (customEnd) {
            const end = new Date(customEnd)
            end.setHours(23, 59, 59, 999)
            currentEnd = end
        } else {
            currentEnd = now
        }
        const diffTime = Math.abs(currentEnd - currentStart)
        previousEnd = new Date(currentStart.getTime() - 1)
        previousStart = new Date(currentStart.getTime() - diffTime)
    } else {
        // 'all' or default -> last 30 days vs previous 30 days for trend comparison
        currentStart = dateDaysAgo(30)
        previousEnd = currentStart
        previousStart = dateDaysAgo(60)
    }

    return { currentStart, currentEnd, previousStart, previousEnd }
}

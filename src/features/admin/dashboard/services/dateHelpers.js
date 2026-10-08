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

export function filterByWindow(tables, { startDate, endDate }) {
    if (!startDate) {
        return { orders: tables.orders, customers: tables.customers }
    }

    return {
        orders: tables.orders.filter(order => {
            const date = new Date(order.placed_at)
            return date >= startDate && date <= endDate
        }),
        customers: tables.customers.filter(customer => {
            const date = new Date(customer.created_at)
            return date >= startDate && date <= endDate
        }),
    }
}

export function filterOrdersAndCustomersByPeriod(tables, period, customStart = null, customEnd = null) {
    return filterByWindow(tables, getPeriodWindow(period, customStart, customEnd))
}

export function getLocalDateKey(date) {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
}

export function getLocalMonthKey(date) {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    return `${year}-${month}`
}
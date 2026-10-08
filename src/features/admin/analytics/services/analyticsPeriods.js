/**
 * Period -> absolute date-range resolution for the admin analytics screens.
 *
 * Every analytics query shares the same notion of "the selected period":
 * `7-days`, `30-days`, `year`, `custom`, or `all` (no lower bound).
 *
 * @module services/analyticsPeriods
 */

const MILLISECONDS_PER_DAY = 1000 * 60 * 60 * 24

/**
 * Start-of-day timestamp `days` before today.
 * @param {number} days
 * @returns {Date}
 */
function dateDaysAgo(days) {
    const date = new Date()
    date.setDate(date.getDate() - days)
    date.setHours(0, 0, 0, 0)
    return date
}

/**
 * Resolves the selected period into a `[startDate, endDate]` window.
 * `startDate` is `null` for unbounded periods (`all`, or `custom`
 * without a start), which callers read as "do not filter".
 * @param {'7-days'|'30-days'|'year'|'custom'|'all'} period
 * @param {string|Date|null} [customStart]
 * @param {string|Date|null} [customEnd]
 * @returns {{ startDate: Date|null, endDate: Date }}
 */
export function getPeriodRanges(period, customStart = null, customEnd = null) {
    const now = new Date()
    let startDate = null
    let endDate = now

    if (period === '7-days') {
        startDate = dateDaysAgo(6) // today + 6 days ago = 7 days
    } else if (period === '30-days') {
        startDate = dateDaysAgo(29) // today + 29 days ago = 30 days
    } else if (period === 'year') {
        startDate = new Date(now.getFullYear(), 0, 1)
    } else if (period === 'custom' && customStart) {
        startDate = new Date(customStart)
        startDate.setHours(0, 0, 0, 0)
        if (customEnd) {
            const end = new Date(customEnd)
            end.setHours(23, 59, 59, 999)
            endDate = end
        }
    }

    return { startDate, endDate }
}

/**
 * Picks the sales-trend bucket size: daily for short windows, monthly for
 * long ones (year / all / custom beyond 60 days).
 * @param {'7-days'|'30-days'|'year'|'custom'|'all'} period
 * @param {Date|null} startDate
 * @param {Date} endDate
 * @returns {'day'|'month'}
 */
export function resolveTrendFormat(period, startDate, endDate) {
    let diffDays = 365
    if (startDate) {
        const diffTime = Math.abs(endDate - startDate)
        diffDays = Math.ceil(diffTime / MILLISECONDS_PER_DAY)
    }

    if (period === '7-days' || period === '30-days' || (period === 'custom' && diffDays <= 60)) {
        return 'day'
    }

    return 'month'
}

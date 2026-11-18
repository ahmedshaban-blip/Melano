import { monthChartPoints, weekChartPoints, yearChartPoints } from './chartPointsPresets.js'
import { allTimeChartPoints, customRangeChartPoints } from './chartPointsCustom.js'

export function buildChartPoints(orders, period, customStart, customEnd, now) {
    if (period === '7-days') {
        return weekChartPoints(now)
    }
    if (period === '30-days') {
        return monthChartPoints(now)
    }
    if (period === 'year') {
        return yearChartPoints(now)
    }
    if (period === 'custom' && customStart) {
        return customRangeChartPoints(now, customStart, customEnd)
    }
    return allTimeChartPoints(now, orders)
}

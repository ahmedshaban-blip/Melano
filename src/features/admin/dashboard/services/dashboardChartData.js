/**
 * Revenue chart series builder.
 *
 * The per-period point builders and the order distribution are split into
 * focused modules; this file keeps the public `getChartData` entry point.
 *
 * @module services/dashboardChartData
 */
import { buildChartPoints } from './chartPoints.js'
import { distributeOrders } from './chartOrderDistribution.js'

export function getChartData(orders, period, customStart = null, customEnd = null) {
    const now = new Date()
    const points = buildChartPoints(orders, period, customStart, customEnd, now)
    return distributeOrders(points, orders, period)
}

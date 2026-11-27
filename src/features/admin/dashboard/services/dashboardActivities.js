/**
 * Realtime dashboard activity feed.
 *
 * The relative-time formatter and the per-source builders are split into
 * focused modules; this file only merges and orders them.
 *
 * @module services/dashboardActivities
 */
import { DEFAULT_MIN_STOCK } from '../../../catalog/index.js'
import { lowStockActivities, orderActivities, productActivities } from './activityBuilders.js'

export function dashboardActivities(orders, products, storeMinStockLevel = DEFAULT_MIN_STOCK) {
  return [
    ...orderActivities(orders, 50),
    ...lowStockActivities(products, 30, storeMinStockLevel),
    ...productActivities(products, 20),
  ].sort((a, b) => b.timestamp - a.timestamp)
}

import { getPeriodRanges, resolveTrendFormat } from './analyticsPeriods.js'
import { fetchAnalyticsTables } from './analyticsQueries.js'
import { filterAnalyticsRows } from './analyticsFilters.js'
import { computeOverviewMetrics, computeSalesTrends } from './analyticsMetrics.js'
import {
    buildBrandSales,
    buildCategorySales,
    buildProductsMap,
    buildTopProducts,
    buildWishlistInsights,
} from './analyticsCatalogAggregations.js'
import { buildOrderStatusDistribution, buildTopCustomers } from './analyticsOrderAggregations.js'

/**
 * Analytics overview orchestrator: read the five source tables for the
 * selected period, narrow them in memory, then hand each slice to the
 * aggregation modules and assemble the payload the page renders.
 *
 * @module services/analyticsOverview
 */

/**
 * Loads every chart, table and metric for the selected period.
 * @param {'7-days'|'30-days'|'year'|'custom'|'all'} [period]
 * @param {string|Date|null} [customStart] Required for the `custom` period.
 * @param {string|Date|null} [customEnd] Defaults to now when omitted.
 * @returns {Promise<{ metrics: object, salesTrends: Array<object>, categorySales: Array<object>, orderStatusDistribution: Array<object>, topProducts: Array<object>, topCustomers: Array<object>, wishlistInsights: Array<object>, brandSales: Array<object> }>}
 * @throws Supabase error from the underlying table reads.
 */
export async function fetchAnalyticsOverview(period = 'all', customStart = null, customEnd = null) {
    const { startDate, endDate } = getPeriodRanges(period, customStart, customEnd)
    const tables = await fetchAnalyticsTables(startDate, endDate)
    const { filteredOrders, filteredCustomers, filteredWishlistItems, filteredOrderItems } =
        filterAnalyticsRows(tables, startDate, endDate)

    const formatType = resolveTrendFormat(period, startDate, endDate)
    const metrics = computeOverviewMetrics({ orders: filteredOrders, customers: filteredCustomers, wishlistItems: filteredWishlistItems })
    const salesTrends = computeSalesTrends({ orders: filteredOrders }, startDate, endDate, formatType)

    const productsMap = buildProductsMap(tables.products)

    return {
        metrics,
        salesTrends,
        categorySales: buildCategorySales(filteredOrderItems, productsMap),
        orderStatusDistribution: buildOrderStatusDistribution(filteredOrders, metrics.totalOrders),
        topProducts: buildTopProducts(filteredOrderItems, productsMap),
        topCustomers: buildTopCustomers(filteredOrders),
        wishlistInsights: buildWishlistInsights(filteredWishlistItems, productsMap),
        brandSales: buildBrandSales(filteredOrderItems, productsMap),
    }
}

/**
 * Admin analytics service entry point.
 *
 * `fetchAnalyticsOverview` orchestrates the period window, the Supabase reads
 * and the aggregations; the supporting modules split by responsibility:
 * period resolution (`analyticsPeriods`), chart label formatting
 * (`analyticsDateLabels`), table reads (`analyticsQueries`), in-memory period
 * filtering (`analyticsFilters`), metric + trend maths (`analyticsMetrics`)
 * and the per-dimension leaderboards (`analyticsCatalogAggregations`,
 * `analyticsOrderAggregations`). This file stays a barrel so existing
 * importers keep resolving `../services/analyticsService.js`.
 *
 * @module services/analyticsService
 */
export * from './analyticsPeriods.js'
export * from './analyticsDateLabels.js'
export * from './analyticsQueries.js'
export * from './analyticsFilters.js'
export * from './analyticsMetrics.js'
export * from './analyticsCatalogAggregations.js'
export * from './analyticsOrderAggregations.js'
export * from './analyticsOverview.js'

/**
 * Catalogue-dimension aggregations barrel: revenue grouped by category and
 * brand, plus the product-level leaderboards (best sellers, most wishlisted).
 *
 * Split into focused modules while this file stays the stable entry point that
 * `analyticsService.js` and `analyticsOverview.js` already resolve.
 *
 * @module services/analyticsCatalogAggregations
 */
export { buildProductsMap } from './analyticsProductMap.js'
export { buildCategorySales } from './analyticsCategorySales.js'
export { buildBrandSales } from './analyticsBrandSales.js'
export { buildTopProducts } from './analyticsTopProducts.js'
export { buildWishlistInsights } from './analyticsWishlistInsights.js'

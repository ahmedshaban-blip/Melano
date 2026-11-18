/**
 * Product lookup used by every catalogue-dimension aggregation. Line items only
 * carry ids and denormalised names, so `productsMap` supplies the current
 * category/brand/title for display.
 *
 * @module services/analyticsProductMap
 */

/**
 * @param {Array<object>} products
 * @returns {Map<string, object>} Product id -> product row.
 */
export function buildProductsMap(products) {
    return new Map(products.map(p => [p.id, p]))
}

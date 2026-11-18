import { activeProductRows } from './productQueries.js'
import { rankProductSearchResults } from './productSearchRanking.js'

/**
 * Searches active products by term (empty term returns `[]`).
 * @param {string} searchTerm
 * @returns {Promise<import('../../../shared/types/database.js').ProductRow[]>}
 */
export async function searchProducts(searchTerm) {
    const trimmed = searchTerm.trim()
    if (!trimmed) return []

    const products = await activeProductRows()
    return rankProductSearchResults(products, trimmed)
}

/**
 * Paged variant of `searchProducts`.
 * @param {string} searchTerm
 * @param {{ page?: number, pageSize?: number }} [args={}]
 */
export async function searchProductsByTitle(searchTerm, { page = 0, pageSize = 10 } = {}) {
    const products = await searchProducts(searchTerm)
    const from = page * pageSize
    const pagedProducts = products.slice(from, from + pageSize)

    return {
        products: pagedProducts,
        hasMore: products.length > from + pageSize,
    }
}

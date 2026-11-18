import { matchSearchField, normalizeArabic } from './arabicNormalization.js'
import { rankProductSearchResults } from './productSearchRanking.js'

/**
 * Builds nav autocomplete suggestions (products + distinct brands/categories).
 * @param {import('../../../shared/types/database.js').ProductRow[]} products
 * @param {string} searchTerm
 * @param {number} [limit=5]
 * @returns {{ products: import('../../../shared/types/database.js').ProductRow[], brands: string[], categories: string[] }}
 */
export function searchSuggestionsFromProducts(products, searchTerm, limit = 5) {
    const results = rankProductSearchResults(products, searchTerm)
    const normalizedQuery = normalizeArabic(searchTerm)
    const matchingValues = (field) => [...new Set(
        results
            .map((product) => product[field])
            .filter((value) => value && matchSearchField(value, normalizedQuery)),
    )].slice(0, limit)

    return {
        products: results.slice(0, limit),
        brands: matchingValues('brand'),
        categories: matchingValues('category'),
    }
}

import { activeProductRows } from './productQueries.js'

/**
 * Strips Arabic diacritics and normalizes alef/hamza variants for search.
 * @param {string} text
 * @returns {string}
 */
export function normalizeArabic(text) {
    if (!text) return ''
    return text
        .replace(/[\u064B-\u0652]/g, '')
        .replace(/[أإآ]/g, 'ا')
        .replace(/ى/g, 'ي')
        .replace(/ؤ/g, 'و')
        .replace(/ئ/g, 'ي')
        .trim()
}

function matchSearchField(value, normalizedQuery) {
    const normalizedValue = normalizeArabic(value)
    return normalizedValue.includes(normalizedQuery)
}

/**
 * Ranks products for a search term: in-stock first, then title > brand/
 * category > description matches, alphabetical within a rank.
 * @param {import('../../../shared/types/database.js').ProductRow[]} products
 * @param {string} searchTerm
 */
export function rankProductSearchResults(products, searchTerm) {
    const normalizedQuery = normalizeArabic(searchTerm)

    if (!normalizedQuery) return []

    return products
        .filter((product) => (
            matchSearchField(product.title, normalizedQuery)
            || matchSearchField(product.brand, normalizedQuery)
            || matchSearchField(product.category, normalizedQuery)
            || matchSearchField(product.description, normalizedQuery)
        ))
        .map((product) => {
            const titleMatch = matchSearchField(product.title, normalizedQuery)
            const brandOrCategoryMatch = matchSearchField(product.brand, normalizedQuery)
                || matchSearchField(product.category, normalizedQuery)
            const descriptionMatch = matchSearchField(product.description, normalizedQuery)

            return {
                ...product,
                searchRank: titleMatch ? 0 : brandOrCategoryMatch ? 1 : descriptionMatch ? 2 : 3,
                isOutOfStock: Number(product.quantity ?? 0) <= 0,
            }
        })
        .sort((first, second) => (
            Number(first.isOutOfStock) - Number(second.isOutOfStock)
            || first.searchRank - second.searchRank
            || first.title.localeCompare(second.title, 'ar')
        ))
}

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

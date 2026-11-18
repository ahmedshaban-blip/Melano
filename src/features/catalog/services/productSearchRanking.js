import { matchSearchField, normalizeArabic } from './arabicNormalization.js'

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

import { productCardFromRow } from '../services/productService.js'

// One cached card per source row, keyed on the row object itself.
//
// `productCardFromRow` allocates a new object every call, so mapping the paged
// slice re-created every card identity even when the underlying row had not
// changed. ProductCard is wrapped in `memo`, so a fresh `product` prop meant
// every already-visible card re-rendered on load-more (visibleCount grows ->
// new paged array -> map re-runs over all rows), not just the newly appended
// ones. Rows held in the products state keep their object identity across
// renders (the array is only replaced when a fetch resolves, and filtering /
// sorting / slicing preserve element identity), so caching on the row gives
// unchanged products a stable `product` prop and lets memo skip them.
//
// A WeakMap keeps no row alive after it leaves the products array; when the
// array is replaced by a fresh fetch the old rows and their cards are simply
// collected.
const cardCache = new WeakMap()

/**
 * Maps a product row to the storefront card view model, reusing the previously
 * built card for the same row object.
 * @param {import('../../../shared/types/database.js').ProductRow} row
 */
export function cachedProductCardFromRow(row) {
  if (row === null || typeof row !== 'object') return productCardFromRow(row)

  let card = cardCache.get(row)
  if (!card) {
    card = productCardFromRow(row)
    cardCache.set(row, card)
  }
  return card
}

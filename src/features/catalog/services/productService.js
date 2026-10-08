/**
 * Product data-access layer + pure view-model mappers.
 *
 * Reads hit the `products` table (admin lists use `select('*')`, storefront
 * search uses a narrow active-only projection with request de-duplication).
 * Image uploads go to the `product-images` storage bucket. Pure mappers
 * (`productCardFromRow`, `inventoryProductFromRow`, …) take a row and return
 * a render-ready view model. Row shapes: `src/types/database.d.ts`.
 *
 * @module services/productService
 */
export * from './productImageService.js'
export * from './productMappers.js'
export * from './productSearch.js'
export * from './productQueries.js'
export * from './productMutations.js'
export * from './productDiscountService.js'

/**
 * Cart + storefront settings data-access layer.
 *
 * This file is the stable entry point for cart data access: the cart line
 * persistence lives in `cartItemsService`, the shipping/free-shipping rules in
 * `shippingSettingsService`, the payment-display settings in
 * `paymentSettingsService`, and the shared single-key `settings` read in
 * `settingValueReader`. Existing importers keep resolving
 * `../services/cartService.js`.
 *
 * All cart persistence goes through the `cart` table; storefront pricing
 * settings (`shipping_fee`, `cod_fee`, …) are read from `settings` via
 * `settingsService` (cached 5 minutes). Row shapes are documented in
 * `src/types/database.d.ts`.
 *
 * @module services/cartService
 */
export * from './cartItemsService.js'
export * from './shippingSettingsService.js'
export * from './paymentSettingsService.js'
export * from './settingValueReader.js'
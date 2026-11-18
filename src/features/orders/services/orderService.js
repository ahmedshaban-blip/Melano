/**
 * Order data-access layer.
 *
 * Reads go through `orders` (+ `customers`, `order_items` joins) and are
 * mapped to view models by `orderFromRow`. Writes for storefront checkout go
 * exclusively through the `place_storefront_order` RPC, which recomputes all
 * prices server-side — the client never sends totals. Row shapes are
 * documented in `src/types/database.d.ts`.
 *
 * Split into focused modules — the image resolver, the row mapper, the queries
 * and the mutations — while this file stays the stable entry point every
 * importer already resolves as `../services/orderService.js`.
 *
 * @module services/orderService
 */
export { withResolvedProductImages } from './orderImageResolver.js'
export { orderFromRow } from './orderRowMapper.js'
export { orderRows } from './orderQueries.js'
export { updateOrderStatus, createStorefrontOrder } from './orderMutations.js'
export { ORDER_STATUS_LABELS as orderStatusLabels } from '../constants/orderStatus.js'

/**
 * Cart line persistence against the `cart` table.
 *
 * Split into focused modules — the shared row mapper, the queries, the add
 * path, and the mutations — while this file stays the stable entry point every
 * importer already resolves as `../services/cartService.js`.
 *
 * @module services/cartItemsService
 */
export { fetchCartItems } from './cartItemQueries.js'
export { addCartItem } from './cartItemAdd.js'
export {
    updateCartItemQuantity,
    setCartItemSelection,
    removeCartItem,
    clearCart,
} from './cartItemMutations.js'

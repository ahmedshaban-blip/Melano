export { CartProvider, useCart } from './store/CartContext.jsx'
export { useCartMembership } from './hooks/useCartMembership.js'
export {
    addCartItem,
    clearCart,
    fetchCartItems,
    fetchCodFee,
    fetchCustomerServicePhone,
    fetchFreeShippingActive,
    fetchFreeShippingThreshold,
    fetchInstaPayAddress,
    fetchInstaPayPhone,
    fetchPaymentSettings,
    fetchShippingFee,
    fetchStorefrontSettings,
    fetchWalletNumber,
    removeCartItem,
    setCartItemSelection,
    updateCartItemQuantity,
} from './services/cartService.js'

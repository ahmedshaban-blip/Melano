import { useHomeWishlist } from './useHomeWishlist.js'
import { useHomeActions } from './useHomeActions.js'

export function useHomeInteractions({ user, handleAction, navigate, cartItems, addItem, removeItem }) {
  const {
    wishlistProductIdSet,
    setWishlistProductIdSet,
    wishlistMessage,
    wishlistToastType,
    notifyWishlist,
    clearWishlistMessage,
  } = useHomeWishlist({ user })

  const { handleWishlistClick, handleQuickBuyClick, handleAddToCartClick } = useHomeActions({
    user,
    handleAction,
    navigate,
    cartItems,
    addItem,
    removeItem,
    wishlistProductIdSet,
    setWishlistProductIdSet,
    notifyWishlist,
    clearWishlistMessage,
  })

  return {
    wishlistProductIdSet,
    wishlistMessage,
    wishlistToastType,
    handleWishlistClick,
    handleQuickBuyClick,
    handleAddToCartClick,
  }
}

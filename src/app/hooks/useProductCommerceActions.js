import { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthInterception, useAuthSession } from '../../features/auth/index.js'
import { useCart, useCartMembership } from '../../features/cart/index.js'
import { useProductWishlist } from './useProductWishlist.js'

export function useProductCommerceActions({ statusMessageChanged } = {}) {
  const navigate = useNavigate()
  const { isLoadingSession, user } = useAuthSession()
  const { addItem, removeItem, cartItems, addingProductId } = useCart()
  const { handleAction } = useAuthInterception()
  const cartProductIdSet = useCartMembership(cartItems)

  const notify = useCallback((message, type = 'success') => {
    statusMessageChanged?.(message, type)
  }, [statusMessageChanged])

  const { wishlistProductIdSet, isWishlistPending, handleWishlistClick } = useProductWishlist({
    handleAction,
    notify,
    user,
  })

  const handleQuickBuyClick = useCallback((product) => {
    handleAction('QUICK_BUY', product, () => {
      navigate(`/checkout/payment?quick_buy=${product.id}`)
    })
  }, [handleAction, navigate])

  const handleAddToCartClick = useCallback((product, quantity = 1, { toggleExisting = true } = {}) => {
    notify('', 'success')
    handleAction('ADD_TO_CART', product, async () => {
      const existingItem = cartItems.find((item) => item.product.id === product.id)
      if (toggleExisting && existingItem) {
        try {
          await removeItem(existingItem.id)
          notify('تمت إزالة المنتج من حقيبة التسوق.', 'success')
        } catch (err) {
          notify(err.message || 'تعذر إزالة المنتج من حقيبة التسوق.', 'error')
        }
      } else {
        try {
          await addItem(product, quantity)
          notify('تمت إضافة المنتج إلى حقيبة التسوق.', 'success')
        } catch (err) {
          notify(err.message || 'تعذر إضافة المنتج إلى حقيبة التسوق.', 'error')
        }
      }
    })
  }, [addItem, cartItems, handleAction, notify, removeItem])

  return {
    addingProductId,
    cartProductIdSet,
    handleAddToCartClick,
    handleQuickBuyClick,
    handleWishlistClick,
    isLoadingSession,
    isWishlistPending,
    user,
    wishlistProductIdSet,
  }
}

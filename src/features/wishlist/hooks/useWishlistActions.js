import { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthInterception } from '../../auth/index.js'
import { useCart } from '../../cart/index.js'
import { removeWishlistItem } from '../services/wishlistService.js'

export function useWishlistActions({ user, setWishlistItems, notifyWishlist }) {
  const navigate = useNavigate()
  const { addItem } = useCart()
  const { handleAction } = useAuthInterception()

  const handleQuickBuyClick = useCallback((product) => {
    handleAction('QUICK_BUY', product, () => {
      navigate(`/checkout/payment?quick_buy=${product.id}`)
    })
  }, [handleAction, navigate])

  const handleAddToCartClick = useCallback((product) => {
    handleAction('ADD_TO_CART', product, () => {
      addItem(product)
      notifyWishlist('تمت إضافة المنتج إلى حقيبة التسوق.', 'success')
    })
  }, [handleAction, addItem, notifyWishlist])

  const handleRemoveFromWishlist = useCallback(async (product) => {
    if (!user) return
    // Optimistic remove
    setWishlistItems((prev) => prev.filter((p) => p.id !== product.id))
    try {
      await removeWishlistItem({ productId: product.id, userId: user.id })
    } catch {
      // Rollback on failure
      setWishlistItems((prev) => [product, ...prev])
      notifyWishlist('تعذر حذف المنتج من المفضلة.', 'error')
    }
  }, [user, notifyWishlist, setWishlistItems])

  return { handleQuickBuyClick, handleAddToCartClick, handleRemoveFromWishlist }
}

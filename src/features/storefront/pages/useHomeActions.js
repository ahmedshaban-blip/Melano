import { addWishlistItem, removeWishlistItem } from '../../wishlist/index.js'

export function useHomeActions({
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
}) {
  const handleWishlistClick = (product) => {
    clearWishlistMessage()
    handleAction('ADD_TO_WISHLIST', product, async () => {
      const isWishlisted = wishlistProductIdSet.has(product.id)
      if (isWishlisted) {
        try {
          await removeWishlistItem({ productId: product.id, userId: user.id })
          setWishlistProductIdSet((currentIds) => {
            const next = new Set(currentIds)
            next.delete(product.id)
            return next
          })
          notifyWishlist('تم حذف المنتج من المفضلة.', 'success')
        } catch (err) {
          console.error(err)
          notifyWishlist('تعذر إزالة المنتج من المفضلة.', 'error')
        }
      } else {
        try {
          await addWishlistItem({ productId: product.id, userId: user.id })
          setWishlistProductIdSet((currentIds) => new Set(currentIds).add(product.id))
          notifyWishlist('تمت إضافة المنتج إلى المفضلة.', 'success')
        } catch (err) {
          console.error(err)
          notifyWishlist('تعذر إضافة المنتج إلى المفضلة.', 'error')
        }
      }
    })
  }

  const handleQuickBuyClick = (product) => {
    handleAction('QUICK_BUY', product, () => {
      navigate(`/checkout/payment?quick_buy=${product.id}`)
    })
  }

  const handleAddToCartClick = (product) => {
    clearWishlistMessage()
    handleAction('ADD_TO_CART', product, async () => {
      const existingItem = cartItems.find((item) => item.product.id === product.id)
      if (existingItem) {
        try {
          await removeItem(existingItem.id)
          notifyWishlist('تمت إزالة المنتج من حقيبة التسوق.', 'success')
        } catch (err) {
          console.error(err)
          notifyWishlist('تعذر إزالة المنتج من حقيبة التسوق.', 'error')
        }
      } else {
        try {
          await addItem(product)
          notifyWishlist('تمت إضافة المنتج إلى حقيبة التسوق.', 'success')
        } catch (err) {
          console.error(err)
          notifyWishlist('تعذر إضافة المنتج إلى حقيبة التسوق.', 'error')
        }
      }
    })
  }

  return { handleWishlistClick, handleQuickBuyClick, handleAddToCartClick }
}

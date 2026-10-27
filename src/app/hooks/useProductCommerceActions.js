import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthInterception, useAuthSession } from '../../features/auth/index.js'
import { useCart, useCartMembership } from '../../features/cart/index.js'
import { addWishlistItem, removeWishlistItem, wishlistProductIds } from '../../features/wishlist/index.js'

export function useProductCommerceActions({ statusMessageChanged } = {}) {
  const navigate = useNavigate()
  const { isLoadingSession, user } = useAuthSession()
  const { addItem, removeItem, cartItems, addingProductId } = useCart()
  const { handleAction } = useAuthInterception()
  const [wishlistProductIdSet, setWishlistProductIdSet] = useState(() => new Set())
  const [isWishlistPending, setIsWishlistPending] = useState(false)
  const cartProductIdSet = useCartMembership(cartItems)

  const notify = useCallback((message, type = 'success') => {
    statusMessageChanged?.(message, type)
  }, [statusMessageChanged])

  useEffect(() => {
    let isMounted = true

    async function loadWishlistItems() {
      if (!user) {
        setWishlistProductIdSet(new Set())
        return
      }

      try {
        const productIds = await wishlistProductIds(user.id)
        if (isMounted) {
          setWishlistProductIdSet(new Set(productIds))
        }
      } catch (wishlistLoadError) {
        if (isMounted) {
          notify(wishlistLoadError.message || 'تعذر تحميل قائمة المفضلة.', 'error')
        }
      }
    }

    loadWishlistItems()

    return () => {
      isMounted = false
    }
  }, [notify, user])

  // These four are passed straight to every `ProductCard`. They must keep a
  // stable identity across a page-index navigation, otherwise `memo(ProductCard)`
  // bails out on all visible cards whenever infinite scroll appends a chunk.
  const toggleWishlist = useCallback(async (product, { optimistic = false } = {}) => {
    if (!product || isWishlistPending) return
    const isWishlisted = wishlistProductIdSet.has(product.id)

    if (optimistic) {
      setWishlistProductIdSet((prev) => {
        const next = new Set(prev)
        if (isWishlisted) next.delete(product.id)
        else next.add(product.id)
        return next
      })
    }

    try {
      if (isWishlisted) {
        await removeWishlistItem({ productId: product.id, userId: user.id })
        if (!optimistic) {
          setWishlistProductIdSet((currentIds) => {
            const next = new Set(currentIds)
            next.delete(product.id)
            return next
          })
        }
        notify('تم حذف المنتج من المفضلة.', 'success')
      } else {
        await addWishlistItem({ productId: product.id, userId: user.id })
        if (!optimistic) {
          setWishlistProductIdSet((currentIds) => new Set(currentIds).add(product.id))
        }
        notify('تمت إضافة المنتج إلى المفضلة.', 'success')
      }
    } catch (wishlistError) {
      if (optimistic) {
        setWishlistProductIdSet((prev) => {
          const next = new Set(prev)
          if (isWishlisted) next.add(product.id)
          else next.delete(product.id)
          return next
        })
      }
      notify(wishlistError.message || (isWishlisted ? 'تعذر حذف المنتج من المفضلة.' : 'تعذر إضافة المنتج إلى المفضلة.'), 'error')
    }
  }, [isWishlistPending, notify, user, wishlistProductIdSet])

  const handleWishlistClick = useCallback((product, options) => {
    notify('', 'success')
    handleAction('ADD_TO_WISHLIST', product, async () => {
      setIsWishlistPending(true)
      try {
        await toggleWishlist(product, options)
      } finally {
        setIsWishlistPending(false)
      }
    })
  }, [handleAction, notify, toggleWishlist])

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

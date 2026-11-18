import { useCallback, useState } from 'react'
import { addWishlistItem, removeWishlistItem } from '../../features/wishlist/index.js'
import { useWishlistProductIds } from './useWishlistProductIds.js'
import { withAddedProductId, withDeletedProductId, withToggledProductId } from './wishlistSetOps.js'

// Wishlist membership for the product-commerce actions: the optimistic toggle,
// its rollback, and the auth-gated click handler. `handleAction` comes from
// useAuthInterception so an unauthenticated click can be intercepted.
export function useProductWishlist({ handleAction, notify, user }) {
  const [wishlistProductIdSet, setWishlistProductIdSet] = useWishlistProductIds(user, notify)
  const [isWishlistPending, setIsWishlistPending] = useState(false)

  // Passed straight to every `ProductCard`. It must keep a stable identity across
  // a page-index navigation, otherwise `memo(ProductCard)` bails out on all
  // visible cards whenever infinite scroll appends a chunk.
  const toggleWishlist = useCallback(async (product, { optimistic = false } = {}) => {
    if (!product || isWishlistPending) return
    const isWishlisted = wishlistProductIdSet.has(product.id)

    if (optimistic) {
      setWishlistProductIdSet((prev) => withToggledProductId(prev, product.id, !isWishlisted))
    }

    try {
      if (isWishlisted) {
        await removeWishlistItem({ productId: product.id, userId: user.id })
        if (!optimistic) {
          setWishlistProductIdSet((currentIds) => withDeletedProductId(currentIds, product.id))
        }
        notify('تم حذف المنتج من المفضلة.', 'success')
      } else {
        await addWishlistItem({ productId: product.id, userId: user.id })
        if (!optimistic) {
          setWishlistProductIdSet((currentIds) => withAddedProductId(currentIds, product.id))
        }
        notify('تمت إضافة المنتج إلى المفضلة.', 'success')
      }
    } catch (wishlistError) {
      if (optimistic) {
        setWishlistProductIdSet((prev) => withToggledProductId(prev, product.id, isWishlisted))
      }
      notify(wishlistError.message || (isWishlisted ? 'تعذر حذف المنتج من المفضلة.' : 'تعذر إضافة المنتج إلى المفضلة.'), 'error')
    }
  }, [isWishlistPending, notify, setWishlistProductIdSet, user, wishlistProductIdSet])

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

  return { wishlistProductIdSet, isWishlistPending, handleWishlistClick }
}

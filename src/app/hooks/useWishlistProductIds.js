import { useEffect, useState } from 'react'
import { wishlistProductIds } from '../../features/wishlist/index.js'

// Loads the signed-in user's wishlisted product ids into a Set. Guests get an
// empty set; a load failure is surfaced through `notify`.
export function useWishlistProductIds(user, notify) {
  const [wishlistProductIdSet, setWishlistProductIdSet] = useState(() => new Set())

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

  return [wishlistProductIdSet, setWishlistProductIdSet]
}

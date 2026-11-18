import { useCallback, useEffect, useState } from 'react'
import { wishlistProducts } from '../services/wishlistService.js'

export function useWishlistItems({ user, isLoadingSession }) {
  const [wishlistItems, setWishlistItems] = useState([])
  const [isLoadingWishlist, setIsLoadingWishlist] = useState(true)
  const [wishlistErrorMessage, setWishlistErrorMessage] = useState('')
  const [wishlistToastType, setWishlistToastType] = useState('success')
  const notifyWishlist = useCallback((message, type = 'success') => {
    setWishlistToastType(type)
    setWishlistErrorMessage(message)
  }, [])

  useEffect(() => {
    let isMounted = true

    async function loadWishlistProducts() {
      if (isLoadingSession) {
        return
      }

      if (!user) {
        setWishlistItems([])
        setIsLoadingWishlist(false)
        return
      }

      try {
        const products = await wishlistProducts(user.id)

        if (isMounted) {
          setWishlistItems(products)
        }
      } catch (wishlistLoadError) {
        if (isMounted) {
          notifyWishlist(wishlistLoadError.message || 'تعذر تحميل قائمة المفضلة.', 'error')
        }
      } finally {
        if (isMounted) {
          setIsLoadingWishlist(false)
        }
      }
    }

    loadWishlistProducts()

    return () => {
      isMounted = false
    }
  }, [isLoadingSession, user, notifyWishlist])

  useEffect(() => {
    if (wishlistErrorMessage) {
      const timer = setTimeout(() => {
        setWishlistErrorMessage('')
      }, 3000)
      return () => clearTimeout(timer)
    }
  }, [wishlistErrorMessage])

  return {
    wishlistItems,
    setWishlistItems,
    isLoadingWishlist,
    wishlistErrorMessage,
    wishlistToastType,
    notifyWishlist,
  }
}

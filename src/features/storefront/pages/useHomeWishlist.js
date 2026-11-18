import { useEffect, useState } from 'react'
import { wishlistProductIds } from '../../wishlist/index.js'

export function useHomeWishlist({ user }) {
  const [wishlistProductIdSet, setWishlistProductIdSet] = useState(() => new Set())
  const [wishlistMessage, setWishlistMessage] = useState('')
  const [wishlistToastType, setWishlistToastType] = useState('success')

  const notifyWishlist = (message, type = 'success') => {
    setWishlistToastType(type)
    setWishlistMessage(message)
  }
  const clearWishlistMessage = () => setWishlistMessage('')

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
      } catch (err) {
        console.error('Failed to load wishlist items:', err)
      }
    }

    loadWishlistItems()

    return () => {
      isMounted = false
    }
  }, [user])

  useEffect(() => {
    if (wishlistMessage) {
      const timer = setTimeout(() => {
        setWishlistMessage('')
      }, 3000)
      return () => clearTimeout(timer)
    }
  }, [wishlistMessage])

  return {
    wishlistProductIdSet,
    setWishlistProductIdSet,
    wishlistMessage,
    wishlistToastType,
    notifyWishlist,
    clearWishlistMessage,
  }
}

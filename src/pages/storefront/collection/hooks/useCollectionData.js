import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthSession } from '../../../../hooks/useAuthSession.js'
import { useCart } from '../../../../context/CartContext.jsx'
import { useCartMembership } from '../../../../hooks/useCartMembership.js'
import { useAuthInterception } from '../../../../context/AuthBarrierContext.jsx'
import { activeProductRows } from '../../../../services/productService.js'
import { addWishlistItem, removeWishlistItem, wishlistProductIds } from '../../../../services/wishlistService.js'

export function useCollectionData() {
  const navigate = useNavigate()
  const { isLoadingSession, user } = useAuthSession()
  const { addItem, removeItem, cartItems, addingProductId } = useCart()
  const { handleAction } = useAuthInterception()

  const [products, setProducts] = useState([])
  // Brands are derived from the loaded products instead of a separate query,
  // so the products table is read once per page load.
  const allBrands = useMemo(
    () => [...new Set(products.map((p) => p.brand).filter(Boolean))].sort(),
    [products]
  )
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [wishlistMessage, setWishlistMessage] = useState('')
  const [wishlistToastType, setWishlistToastType] = useState('success')
  const notifyWishlist = (message, type = 'success') => {
    setWishlistToastType(type)
    setWishlistMessage(message)
  }
  const [wishlistProductIdSet, setWishlistProductIdSet] = useState(() => new Set())

  const cartProductIdSet = useCartMembership(cartItems)

  useEffect(() => {
    let isMounted = true

    async function loadActiveProducts() {
      try {
        const activeProducts = await activeProductRows()
        if (isMounted) {
          setProducts(activeProducts)
        }
      } catch (productsLoadError) {
        if (isMounted) {
          setErrorMessage(productsLoadError.message || 'تعذر تحميل المنتجات.')
        }
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }

    loadActiveProducts()

    return () => {
      isMounted = false
    }
  }, [])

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
          notifyWishlist(wishlistLoadError.message || 'تعذر تحميل قائمة المفضلة.', 'error')
        }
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

  const handleWishlistClick = (product) => {
    setWishlistMessage('')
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
        } catch (wishlistError) {
          notifyWishlist(wishlistError.message || 'تعذر حذف المنتج من المفضلة.', 'error')
        }
      } else {
        try {
          await addWishlistItem({ productId: product.id, userId: user.id })
          setWishlistProductIdSet((currentIds) => new Set(currentIds).add(product.id))
          notifyWishlist('تمت إضافة المنتج إلى المفضلة.', 'success')
        } catch (wishlistError) {
          notifyWishlist(wishlistError.message || 'تعذر إضافة المنتج إلى المفضلة.', 'error')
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
    handleAction('ADD_TO_CART', product, async () => {
      const existingItem = cartItems.find((item) => item.product.id === product.id)
      if (existingItem) {
        try {
          await removeItem(existingItem.id)
          notifyWishlist('تمت إزالة المنتج من حقيبة التسوق.', 'success')
        } catch (err) {
          notifyWishlist(err.message || 'تعذر إزالة المنتج من حقيبة التسوق.', 'error')
        }
      } else {
        try {
          await addItem(product)
          notifyWishlist('تمت إضافة المنتج إلى حقيبة التسوق.', 'success')
        } catch (err) {
          notifyWishlist(err.message || 'تعذر إضافة المنتج إلى حقيبة التسوق.', 'error')
        }
      }
    })
  }

  return {
    products,
    allBrands,
    isLoading,
    errorMessage,
    wishlistMessage,
    wishlistToastType,
    wishlistProductIdSet,
    cartProductIdSet,
    addingProductId,
    isLoadingSession,
    handleWishlistClick,
    handleQuickBuyClick,
    handleAddToCartClick,
  }
}

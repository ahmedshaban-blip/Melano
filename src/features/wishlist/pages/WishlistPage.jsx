import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { EmptyState } from '../../../shared/ui/EmptyState.jsx'
import { MelanoLoader } from '../../../shared/ui/MelanoLoader.jsx'
import { SectionHeader } from '../../../shared/ui/SectionHeader.jsx'
import { useSeo } from '../../../shared/hooks/useSeo.js'
import { useCartMembership } from '../../cart/index.js'
import { ProductCard } from '../../catalog/index.js'
import { useAuthSession } from '../../auth/index.js'
import { useCart } from '../../cart/index.js'
import { useAuthInterception } from '../../auth/index.js'
import { removeWishlistItem, wishlistProducts } from '../services/wishlistService.js'
import { Toast } from '../../../shared/ui/Toast.jsx'

export default function WishlistPage() {
  useSeo({
    title: 'قائمة المفضلة',
    noindex: true,
  })
  const navigate = useNavigate()
  const [wishlistItems, setWishlistItems] = useState([])
  const [isLoadingWishlist, setIsLoadingWishlist] = useState(true)
  const [wishlistErrorMessage, setWishlistErrorMessage] = useState('')
  const [wishlistToastType, setWishlistToastType] = useState('success')
  const notifyWishlist = useCallback((message, type = 'success') => {
    setWishlistToastType(type)
    setWishlistErrorMessage(message)
  }, [])
  const { isLoadingSession, user } = useAuthSession()
  const { addItem, cartItems, addingProductId } = useCart()
  const cartProductIdSet = useCartMembership(cartItems)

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
  }, [user, notifyWishlist])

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

  return (
    <>
      <section className="app-container page-section">
        <SectionHeader eyebrow="المفضلة" title="قائمة المفضلة" description="اختيارات محفوظة للعودة إليها لاحقاً." />
        {isLoadingSession || isLoadingWishlist ? (
          <MelanoLoader message="جاري تحميل قائمة المفضلة..." minHeight="32vh" />
        ) : null}
        <Toast type={wishlistToastType} message={wishlistErrorMessage} />
        {!isLoadingSession && !user ? (
          <EmptyState
            icon="♡"
            title="تسجيل الدخول مطلوب"
            description="سجل دخولك لعرض قائمة المفضلة الخاصة بك."
            ctaText="تسجيل الدخول"
            ctaLink="/login"
          />
        ) : null}
        {!isLoadingSession && !isLoadingWishlist && user && wishlistItems.length > 0 ? (
          <>
            <div className="wishlist-view-header">
              <span className="products-count-text">{wishlistItems.length} منتج</span>
            </div>
            <div className="product-grid">
              {wishlistItems.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  isInCart={cartProductIdSet.has(product.id)}
                  isAddingToCart={addingProductId === product.id}
                  onQuickBuyClick={handleQuickBuyClick}
                  onAddToCartClick={handleAddToCartClick}
                  onRemoveFromWishlistClick={handleRemoveFromWishlist}
                />
              ))}
            </div>
          </>
        ) : null}
        {!isLoadingSession && !isLoadingWishlist && user && wishlistItems.length === 0 ? (
          <EmptyState
            icon="♡"
            title="قائمتك فارغة"
            description="أضيفي منتجاتك المفضلة من المجموعة وستظهر هنا للعودة إليها في أي وقت."
            ctaText="تصفح المجموعة"
            ctaLink="/collection"
          />
        ) : null}
      </section>
    </>
  )
}

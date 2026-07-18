import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { EmptyState } from '../../components/common/EmptyState.jsx'
import { MelanoLoader } from '../../components/common/MelanoLoader.jsx'
import { SectionHeader } from '../../components/common/SectionHeader.jsx'
import { StorefrontLayout } from '../../components/layout/StorefrontLayout.jsx'
import { useSeo } from '../../hooks/useSeo.js'
import { ProductCard } from '../../components/product/ProductCard.jsx'
import { useAuthSession } from '../../hooks/useAuthSession.js'
import { useCart } from '../../context/CartContext.jsx'
import { useAuthInterception } from '../../context/AuthBarrierContext.jsx'
import { removeWishlistItem, wishlistProducts } from '../../services/wishlistService.js'

export default function WishlistPage() {
  useSeo({
    title: 'قائمة المفضلة',
    noindex: true,
  })
  const navigate = useNavigate()
  const [wishlistItems, setWishlistItems] = useState([])
  const [isLoadingWishlist, setIsLoadingWishlist] = useState(true)
  const [wishlistErrorMessage, setWishlistErrorMessage] = useState('')
  const { isLoadingSession, user } = useAuthSession()
  const { addItem, cartItems, addingProductId } = useCart()
  const cartProductIdSet = useMemo(() => new Set(cartItems.map((item) => item.product.id)), [cartItems])

  const { handleAction } = useAuthInterception()

  const handleQuickBuyClick = (product) => {
    handleAction('QUICK_BUY', product, () => {
      navigate(`/checkout/payment?quick_buy=${product.id}`)
    })
  }

  const handleAddToCartClick = (product) => {
    handleAction('ADD_TO_CART', product, () => {
      addItem(product)
      setWishlistErrorMessage('تمت إضافة المنتج إلى حقيبة التسوق.')
    })
  }

  const handleRemoveFromWishlist = async (product) => {
    if (!user) return
    // Optimistic remove
    setWishlistItems((prev) => prev.filter((p) => p.id !== product.id))
    try {
      await removeWishlistItem({ productId: product.id, userId: user.id })
    } catch {
      // Rollback on failure
      setWishlistItems((prev) => [product, ...prev])
      setWishlistErrorMessage('تعذر حذف المنتج من المفضلة.')
    }
  }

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
          setWishlistErrorMessage(wishlistLoadError.message || 'تعذر تحميل قائمة المفضلة.')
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
  }, [isLoadingSession, user])

  useEffect(() => {
    if (wishlistErrorMessage) {
      const timer = setTimeout(() => {
        setWishlistErrorMessage('')
      }, 3000)
      return () => clearTimeout(timer)
    }
  }, [wishlistErrorMessage])

  return (
    <StorefrontLayout>
      <section className="app-container page-section">
        <SectionHeader eyebrow="المفضلة" title="قائمة المفضلة" description="اختيارات محفوظة للعودة إليها لاحقاً." />
        {isLoadingSession || isLoadingWishlist ? (
          <MelanoLoader message="جاري تحميل قائمة المفضلة..." minHeight="32vh" />
        ) : null}
        {wishlistErrorMessage && (
          <div className={`melano-toast${wishlistErrorMessage.includes('تعذر') || wishlistErrorMessage.includes('خطأ') ? ' melano-toast--error' : ''}`} role="alert">
            <span className="material-symbols-outlined melano-toast__icon">
              {wishlistErrorMessage.includes('تعذر') || wishlistErrorMessage.includes('خطأ') ? 'error' : 'check_circle'}
            </span>
            <span className="melano-toast__text">{wishlistErrorMessage}</span>
          </div>
        )}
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
        ) : null}
        {!isLoadingSession && !isLoadingWishlist && user && wishlistItems.length === 0 ? (
          <EmptyState icon="✧" title="لا توجد منتجات" description="أضيفي منتجاتك المفضلة من صفحة المنتجات." />
        ) : null}
      </section>
    </StorefrontLayout>
  )
}

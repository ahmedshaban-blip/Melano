import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { EmptyState } from '../../components/common/EmptyState.jsx'
import { SectionHeader } from '../../components/common/SectionHeader.jsx'
import { StorefrontLayout } from '../../components/layout/StorefrontLayout.jsx'
import { ProductCard } from '../../components/product/ProductCard.jsx'
import { useAuthSession } from '../../hooks/useAuthSession.js'
import { wishlistProducts } from '../../services/wishlistService.js'

export default function WishlistPage() {
  const navigate = useNavigate()
  const [wishlistItems, setWishlistItems] = useState([])
  const [isLoadingWishlist, setIsLoadingWishlist] = useState(true)
  const [wishlistErrorMessage, setWishlistErrorMessage] = useState('')
  const { isLoadingSession, user } = useAuthSession()

  const handleQuickBuyClick = (product) => {
    navigate(`/checkout/payment?quick_buy=${product.id}`)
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

  return (
    <StorefrontLayout>
      <section className="app-container page-section">
        <SectionHeader eyebrow="المفضلة" title="قائمة رغباتك" description="اختيارات محفوظة للعودة إليها لاحقاً." />
        {isLoadingSession || isLoadingWishlist ? (
          <p className="text-on-surface-variant font-body-md">جاري تحميل قائمة المفضلة...</p>
        ) : null}
        {wishlistErrorMessage ? (
          <p className="text-on-surface-variant font-body-md">{wishlistErrorMessage}</p>
        ) : null}
        {!isLoadingSession && !user ? (
          <EmptyState
            title="تسجيل الدخول مطلوب"
            description={(
              <>
                سجلي دخولك لعرض قائمة المفضلة الخاصة بك. <Link to="/login">تسجيل الدخول</Link>
              </>
            )}
          />
        ) : null}
        {!isLoadingSession && !isLoadingWishlist && user && wishlistItems.length > 0 ? (
          <div className="product-grid">
            {wishlistItems.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onQuickBuyClick={handleQuickBuyClick}
              />
            ))}
          </div>
        ) : null}
        {!isLoadingSession && !isLoadingWishlist && user && wishlistItems.length === 0 ? (
          <EmptyState title="لا توجد منتجات" description="أضيفي منتجاتك المفضلة من صفحة المجموعة." />
        ) : null}
      </section>
    </StorefrontLayout>
  )
}

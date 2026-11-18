import { EmptyState } from '../../../shared/ui/EmptyState.jsx'
import { MelanoLoader } from '../../../shared/ui/MelanoLoader.jsx'
import { SectionHeader } from '../../../shared/ui/SectionHeader.jsx'
import { useSeo } from '../../../shared/hooks/useSeo.js'
import { useCart, useCartMembership } from '../../cart/index.js'
import { ProductCard } from '../../catalog/index.js'
import { useAuthSession } from '../../auth/index.js'
import { Toast } from '../../../shared/ui/Toast.jsx'
import { useWishlistItems } from '../hooks/useWishlistItems.js'
import { useWishlistActions } from '../hooks/useWishlistActions.js'

export default function WishlistPage() {
  useSeo({
    title: 'قائمة المفضلة',
    noindex: true,
  })
  const { isLoadingSession, user } = useAuthSession()
  const { cartItems, addingProductId } = useCart()
  const cartProductIdSet = useCartMembership(cartItems)
  const { wishlistItems, setWishlistItems, isLoadingWishlist, wishlistErrorMessage, wishlistToastType, notifyWishlist } = useWishlistItems({ user, isLoadingSession })
  const { handleQuickBuyClick, handleAddToCartClick, handleRemoveFromWishlist } = useWishlistActions({ user, setWishlistItems, notifyWishlist })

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

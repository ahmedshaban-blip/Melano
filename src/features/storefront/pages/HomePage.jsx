import { useNavigate } from 'react-router-dom'
import { useDeferredSections } from '../../../shared/hooks/useDeferredSections.js'
import { useSeo } from '../../../shared/hooks/useSeo.js'
import { SITE_URL } from '../../../shared/constants/site.js'
import { useAuthInterception, useAuthSession } from '../../auth/index.js'
import { useCart, useCartMembership } from '../../cart/index.js'
import { Toast } from '../../../shared/ui/Toast.jsx'
import { CinematicHero } from '../components/home/CinematicHero.jsx'
import { DeferredHomeSections } from '../components/home/DeferredHomeSections.jsx'
import { useHomeProducts } from './useHomeProducts.js'
import { useHomeSections } from './useHomeSections.js'
import { useHomeInteractions } from './useHomeInteractions.js'
import { useHomeImageWarmup } from './useHomeImageWarmup.js'

export default function HomePage() {
  useSeo({
    title: 'الرئيسية',
    description: 'اكتشفي الجمال عالي الأداء المصمم للذوق الرفيع. متجر ميلانو يوفر لكِ أحدث مستحضرات التجميل والعناية الفاخرة والعطور الساحرة.',
    canonicalUrl: `${SITE_URL}/`,
  })

  const { products, isLoading, homeErrorMessage, customerPhone } = useHomeProducts()
  const { dynamicArrivals, dynamicSaleItems, dynamicCategories } = useHomeSections(products)

  const navigate = useNavigate()
  const { isLoadingSession, user } = useAuthSession()
  const { addItem, removeItem, cartItems, addingProductId } = useCart()
  const { handleAction } = useAuthInterception()
  // `StorefrontLayout` already resets scroll on every pathname change, for
  // every storefront page. Repeating it here ran a second forced layout in the
  // same commit, on the one page that then has a full-viewport hero to lay out.

  const cartProductIdSet = useCartMembership(cartItems)

  const {
    wishlistProductIdSet,
    wishlistMessage,
    wishlistToastType,
    handleWishlistClick,
    handleQuickBuyClick,
    handleAddToCartClick,
  } = useHomeInteractions({ user, handleAction, navigate, cartItems, addItem, removeItem })

  // Below-fold sections wait for the entrance to settle (see
  // useDeferredSections); skeletons reserve their space meanwhile.
  const sectionsReady = useDeferredSections()

  useHomeImageWarmup(products, dynamicArrivals, dynamicSaleItems)

  const gridProps = {
    wishlistProductIdSet,
    isLoadingSession,
    cartProductIdSet,
    addingProductId,
    onQuickBuyClick: handleQuickBuyClick,
    onWishlistClick: handleWishlistClick,
    onAddToCartClick: handleAddToCartClick,
  }

  return (
    <>
      <div className="home-page" dir="rtl">
        <CinematicHero />
        {homeErrorMessage ? (
          <p className="home-container text-on-surface-variant font-body-md">{homeErrorMessage}</p>
        ) : null}
        <DeferredHomeSections
          sectionsReady={sectionsReady}
          dynamicCategories={dynamicCategories}
          isLoading={isLoading}
          dynamicArrivals={dynamicArrivals}
          dynamicSaleItems={dynamicSaleItems}
          customerPhone={customerPhone}
          gridProps={gridProps}
        />
      </div>
      <Toast type={wishlistToastType} message={wishlistMessage} />
    </>
  )
}

import { useEffect, useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDeferredSections } from '../../../shared/hooks/useDeferredSections.js'
import { useSeo } from '../../../shared/hooks/useSeo.js'
import { useAuthInterception } from '../../auth/index.js'
import { useAuthSession } from '../../auth/index.js'
import { useCart } from '../../cart/index.js'
import { useCartMembership } from '../../cart/index.js'
import { addWishlistItem, removeWishlistItem, wishlistProductIds } from '../../wishlist/index.js'
import { productCardFromRow } from '../../catalog/index.js'
import { fetchCustomerServicePhone } from '../../cart/index.js'
import { Toast } from '../../../shared/ui/Toast.jsx'
import { CinematicHero } from '../components/home/CinematicHero.jsx'
import { CategoryCards } from '../components/home/CategoryCards.jsx'
import { ArrivalGrid, SaleGrid } from '../components/home/ProductSections.jsx'
import { PromotionBanner } from '../components/home/PromotionBanner.jsx'
import { BeautyConsultation, BrandsMarquee, HomeFooter } from '../components/home/HomeBrandContact.jsx'
import { SectionSkeleton } from '../components/home/homeMotion.jsx'
import {
  fetchActiveProducts,
  readPrimedProducts,
  staleWhileRevalidate,
} from '../services/homePageCache.js'


const categoryImageMap = {
  'العناية بالبشرة': 'skincare',
  'مكياج': 'makeup',
  'المكياج': 'makeup',
  'عطور': 'fragrance',
  'العطور': 'fragrance',
  'العناية بالشعر': 'hair',
  'مستلزمات الأطفال': 'kids',
  'مستلزمات الاطفال': 'kids',
  'إكسسوارات': 'accessories',
  'الإكسسوارات': 'accessories',
}
export default function HomePage() {
  useSeo({
    title: 'الرئيسية',
    description: 'اكتشفي الجمال عالي الأداء المصمم للذوق الرفيع. متجر ميلانو يوفر لكِ أحدث مستحضرات التجميل والعناية الفاخرة والعطور الساحرة.',
    canonicalUrl: 'https://melano.store/',
  })

  /* Seeded from the request main.jsx already started, so when the response is
     cached or fast the grids are correct on the first render instead of arriving
     as a state update mid-entrance (measured: removing that update moved the worst
     frame of the load by 570ms). */
  const [products, setProducts] = useState(() => readPrimedProducts() ?? [])
  const [isLoading, setIsLoading] = useState(true)
  const [homeErrorMessage, setHomeErrorMessage] = useState('')
  const [customerPhone, setCustomerPhone] = useState('01013857887')
  const [wishlistProductIdSet, setWishlistProductIdSet] = useState(() => new Set())
  const [wishlistMessage, setWishlistMessage] = useState('')
  const [wishlistToastType, setWishlistToastType] = useState('success')
  const notifyWishlist = (message, type = 'success') => {
    setWishlistToastType(type)
    setWishlistMessage(message)
  }

  const navigate = useNavigate()
  const { isLoadingSession, user } = useAuthSession()
  const { addItem, removeItem, cartItems, addingProductId } = useCart()
  const { handleAction } = useAuthInterception()
  // `StorefrontLayout` already resets scroll on every pathname change, for
  // every storefront page. Repeating it here ran a second forced layout in the
  // same commit, on the one page that then has a full-viewport hero to lay out.

  const cartProductIdSet = useCartMembership(cartItems)

  useEffect(() => {
    let isMounted = true

    staleWhileRevalidate({
      key: 'melano:home:customer-service-phone',
      fetcher: fetchCustomerServicePhone,
      onUpdate: (phone) => {
        if (isMounted) setCustomerPhone(phone)
      },
    })
      .catch((err) => console.error('Failed to load phone number:', err))

    staleWhileRevalidate({
      key: 'melano:home:active-products',
      fetcher: fetchActiveProducts,
      onUpdate: (activeProducts) => {
        if (isMounted) setProducts(activeProducts)
      },
    })
      .catch((err) => {
        if (isMounted) setHomeErrorMessage(err.message || 'تعذر تحميل المنتجات.')
      })
      .finally(() => {
        if (isMounted) setIsLoading(false)
      })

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
        } catch (err) {
          console.error(err)
          notifyWishlist('تعذر إزالة المنتج من المفضلة.', 'error')
        }
      } else {
        try {
          await addWishlistItem({ productId: product.id, userId: user.id })
          setWishlistProductIdSet((currentIds) => new Set(currentIds).add(product.id))
          notifyWishlist('تمت إضافة المنتج إلى المفضلة.', 'success')
        } catch (err) {
          console.error(err)
          notifyWishlist('تعذر إضافة المنتج إلى المفضلة.', 'error')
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
    setWishlistMessage('')
    handleAction('ADD_TO_CART', product, async () => {
      const existingItem = cartItems.find((item) => item.product.id === product.id)
      if (existingItem) {
        try {
          await removeItem(existingItem.id)
          notifyWishlist('تمت إزالة المنتج من حقيبة التسوق.', 'success')
        } catch (err) {
          console.error(err)
          notifyWishlist('تعذر إزالة المنتج من حقيبة التسوق.', 'error')
        }
      } else {
        try {
          await addItem(product)
          notifyWishlist('تمت إضافة المنتج إلى حقيبة التسوق.', 'success')
        } catch (err) {
          console.error(err)
          notifyWishlist('تعذر إضافة المنتج إلى حقيبة التسوق.', 'error')
        }
      }
    })
  }

  /* Derived from `products` alone, so this recomputes when the product rows
     change and never when cart, wishlist or hover state does. It used to run on
     every render: `productCardFromRow` formats currency per card, and the
     measured profile had formatCurrency at 155ms of self time in one load. */
  const { dynamicArrivals, dynamicSaleItems, dynamicCategories } = useMemo(() => {
    // Process arrivals (newest 4 products)
    const dynamicArrivals = products.slice(0, 4).map(productCardFromRow)

    // Process sale items (products with original_price > price, max 4)
    const dynamicSaleItems = products
      .filter((p) => p.original_price && Number(p.original_price) > Number(p.price))
      .slice(0, 4)
      .map(productCardFromRow)

    // Extract unique categories from products
    const uniqueCategories = [...new Set(products.map((p) => p.category))].filter(Boolean)

    const dynamicCategories = uniqueCategories.map((catName) => {
      const image = categoryImageMap[catName] || 'skincare'
      let cta = 'اكتشفي المجموعة'
      if (catName.includes('بشرة') || catName.includes('البشرة')) {
        cta = 'اكتشفي الروتين'
      } else if (catName.includes('مكياج') || catName.includes('المكياج')) {
        cta = 'اكتشفي الفن'
      } else if (catName.includes('عطور') || catName.includes('العطور')) {
        cta = 'استشعري الأناقة'
      } else if (catName.includes('شعر') || catName.includes('الشعر')) {
        cta = 'تألقي بجمال شعرك'
      }

      return {
        id: catName,
        title: catName,
        cta,
        image,
      }
    })
    return { dynamicArrivals, dynamicSaleItems, dynamicCategories }
  }, [products])

  // Below-fold sections wait for the entrance to settle (see
  // useDeferredSections); skeletons reserve their space meanwhile.
  const sectionsReady = useDeferredSections()

  /* Warm the grid photos the moment the product rows arrive, not when the
   * deferred sections mount.
   *
   * Why: entering "وصل حديثاً" / "عروض الموسم" with the photos still on the
   * network was the homepage's one remaining source of dropped frames
   * (perf-lab/arrivals-sale-jank.mjs: 17 frames >33ms cold vs 1 once fetched,
   * consistent across every rep). The photos come from slow third-party hosts
   * (measured: gaiimnistanbul.com 819ms, medimixegypt.com 433ms), so starting
   * the download after the entrance settles (1500ms + idle) still left them
   * arriving mid-scroll. Kicking it off as soon as `products` lands gives the
   * slowest host its full round trip before the user can reach the grid.
   *
   * The first row is also loaded eagerly by the grids themselves; this covers
   * the rest. Decode is left to the browser (the img is `decoding="async"`);
   * only the bytes are warmed here. */
  useEffect(() => {
    if (products.length === 0 || typeof Image === 'undefined') return undefined

    let cancelled = false
    let idleId = null
    let timeoutId = null

    const warm = () => {
      if (cancelled) return
      const urls = [
        ...dynamicArrivals.map((p) => p.imageUrl),
        ...dynamicSaleItems.map((p) => p.imageUrl),
      ].filter(Boolean)
      for (const url of new Set(urls)) {
        const img = new Image()
        img.decoding = 'async'
        img.src = url
      }
    }

    // Next idle turn, so the prefetch never lands inside the render/commit that
    // just produced `products` — but no longer gated on the section mount.
    // Both handles are kept so the cleanup always cancels whichever was armed;
    // a leaked idle/timeout callback would fire against a later test's DOM.
    if (typeof window.requestIdleCallback === 'function') {
      idleId = window.requestIdleCallback(warm, { timeout: 800 })
    } else {
      timeoutId = window.setTimeout(warm, 150)
    }

    return () => {
      cancelled = true
      if (idleId !== null && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleId)
      } else if (timeoutId !== null) {
        window.clearTimeout(timeoutId)
      }
    }
  }, [products, dynamicArrivals, dynamicSaleItems])

  return (
    <>
      <div className="home-page" dir="rtl">
        <CinematicHero />
        {homeErrorMessage ? (
          <p className="home-container text-on-surface-variant font-body-md">{homeErrorMessage}</p>
        ) : null}
        {sectionsReady ? (
          <CategoryCards categories={dynamicCategories} isLoading={isLoading} />
        ) : (
          <SectionSkeleton wrapperClassName="home-section" height="34rem" />
        )}
        {sectionsReady ? (
          <ArrivalGrid
            products={dynamicArrivals}
            isLoading={isLoading}
            wishlistProductIdSet={wishlistProductIdSet}
            isLoadingSession={isLoadingSession}
            cartProductIdSet={cartProductIdSet}
            addingProductId={addingProductId}
            onQuickBuyClick={handleQuickBuyClick}
            onWishlistClick={handleWishlistClick}
            onAddToCartClick={handleAddToCartClick}
          />
        ) : (
          <SectionSkeleton wrapperClassName="home-section home-section--muted" height="38rem" />
        )}
        {sectionsReady ? (
          <PromotionBanner />
        ) : (
          <SectionSkeleton wrapperClassName="home-promo" height="100%" />
        )}
        {sectionsReady ? (
          <SaleGrid
            products={dynamicSaleItems}
            isLoading={isLoading}
            wishlistProductIdSet={wishlistProductIdSet}
            isLoadingSession={isLoadingSession}
            cartProductIdSet={cartProductIdSet}
            addingProductId={addingProductId}
            onQuickBuyClick={handleQuickBuyClick}
            onWishlistClick={handleWishlistClick}
            onAddToCartClick={handleAddToCartClick}
          />
        ) : (
          <SectionSkeleton wrapperClassName="home-section" height="38rem" />
        )}
        {sectionsReady ? (
          <BrandsMarquee />
        ) : (
          <SectionSkeleton wrapperClassName="home-brands" height="6rem" />
        )}
        {sectionsReady ? (
          <BeautyConsultation customerPhone={customerPhone} />
        ) : (
          <SectionSkeleton wrapperClassName="home-newsletter" height="20rem" />
        )}
        {sectionsReady ? (
          <HomeFooter customerPhone={customerPhone} />
        ) : (
          <SectionSkeleton wrapperClassName="home-footer" height="22rem" />
        )}
      </div>
      <Toast type={wishlistToastType} message={wishlistMessage} />
    </>
  )
}

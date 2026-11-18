import { useEffect, useMemo, useState } from 'react'
import '../../../styles/product-details.css'
import { Link, useParams } from 'react-router-dom'
import { useSeo } from '../../../shared/hooks/useSeo.js'
import { MelanoLoader } from '../../../shared/ui/MelanoLoader.jsx'
import { ProductBreadcrumbs } from '../components/product-details/ProductBreadcrumbs.jsx'
import { ProductGallery } from '../components/product-details/ProductGallery.jsx'
import { ProductInfoPanel } from '../components/product-details/ProductInfoPanel.jsx'
import { ProductStatusMessage } from '../components/product-details/ProductStatusMessage.jsx'
import { Toast, STOCK_EXCEEDED_MESSAGE } from '../../../shared/ui/Toast.jsx'
import { RelatedProductsSection } from '../components/product-details/RelatedProductsSection.jsx'
import {
  activeProductRows,
  formatCurrency,
  productCardFromRow,
  productImageUrlFallback,
  productRow,
} from '../services/productService.js'

const EMPTY_PRODUCT_ID_SET = new Set()

export default function ProductDetailsPage({ commerce = {} }) {
  const { productId } = useParams()

  // State Management
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [relatedProducts, setRelatedProducts] = useState([])
  const [activeImageIndex, setActiveImageIndex] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [statusMessage, setStatusMessage] = useState('')
  // Ticks each time the stock limit is hit, so the toast re-shows even when the
  // message text is identical to the previous one.
  const [stockNoticeKey, setStockNoticeKey] = useState(0)
  const {
    addingProductId = null,
    cartProductIdSet = EMPTY_PRODUCT_ID_SET,
    handleAddToCartClick,
    handleQuickBuyClick,
    handleWishlistClick,
    isLoadingSession = false,
    isWishlistPending = false,
    wishlistProductIdSet = EMPTY_PRODUCT_ID_SET,
    statusMessage: commerceStatusMessage = '',
    clearStatusMessage,
  } = commerce

  useSeo({
    title: product ? product.title : 'جاري التحميل...',
    description: product ? (product.description ? product.description.substring(0, 160) : product.title) : 'جاري تحميل تفاصيل المنتج من ميلانو لمستحضرات التجميل الفاخرة.',
    canonicalUrl: product ? `https://melano.store/product/${product.id}` : undefined,
    ogType: 'product',
    ogImage: product ? (product.imageUrl || product.image_urls?.[0]) : undefined,
  })

  // Derived Values
  const images = useMemo(() => {
    if (product?.image_urls && product.image_urls.length > 0) {
      return product.image_urls
    }
    return [product?.imageUrl || productImageUrlFallback()]
  }, [product])

  const formattedRelated = useMemo(() => {
    return relatedProducts.map(productCardFromRow)
  }, [relatedProducts])

  const hasDiscount = product && product.original_price && Number(product.original_price) > Number(product.price)
  const discountPercent = hasDiscount
    ? Math.round(((Number(product.original_price) - Number(product.price)) / Number(product.original_price)) * 100)
    : 0

  const isMainProductWishlisted = product ? wishlistProductIdSet.has(product.id) : false

  const displayedStatusMessage = statusMessage || commerceStatusMessage

  // Load product and related products
  useEffect(() => {
    let isMounted = true
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true)
    setError('')
    setActiveImageIndex(0)
    setQuantity(1)
    setStatusMessage('')

    async function fetchProductDetails() {
      try {
        const prodData = await productRow(productId)
        if (!isMounted) return

        if (!prodData || prodData.status !== 'نشط') {
          setError('عذراً، هذا المنتج غير متوفر حالياً.')
          setProduct(null)
          return
        }

        const formatted = {
          ...prodData,
          imageUrl: prodData.image_urls?.[0] || productImageUrlFallback(),
          imageAlt: prodData.title,
        }
        setProduct(formatted)

        // Load related products
        try {
          const activeRows = await activeProductRows()
          if (!isMounted) return

          const categoryRelated = activeRows.filter(
            (row) => row.category === prodData.category && row.id !== prodData.id
          )
          const shuffledCategory = [...categoryRelated].sort(() => Math.random() - 0.5)
          let finalRelated = shuffledCategory
          if (finalRelated.length < 4) {
            const otherRelated = activeRows.filter(
              (row) => row.category !== prodData.category && row.id !== prodData.id
            )
            const shuffledOther = [...otherRelated].sort(() => Math.random() - 0.5)
            finalRelated = [...finalRelated, ...shuffledOther].slice(0, 4)
          } else {
            finalRelated = finalRelated.slice(0, 4)
          }
          setRelatedProducts(finalRelated)
        } catch (err) {
          console.error('Failed to load related products:', err)
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'تعذر تحميل تفاصيل المنتج.')
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    if (productId) {
      fetchProductDetails()
    }

    return () => {
      isMounted = false
    }
  }, [productId])

  // Stepper functions
  //
  // Both clamp to `maxStock`. That clamp used to be silent, so tapping `+` at
  // the ceiling simply stopped with no explanation. It now raises the same
  // toast the cart does (shared message, shared component), which keeps the two
  // surfaces consistent and tells the shopper why the control stopped.
  const handleQuantityChange = (val) => {
    const maxStock = product?.quantity ?? 0
    if (maxStock <= 0) {
      setQuantity(1)
      return
    }
    const parsed = parseInt(val, 10)
    if (!isNaN(parsed)) {
      if (parsed > maxStock) {
        setStatusMessage(STOCK_EXCEEDED_MESSAGE)
        setStockNoticeKey((n) => n + 1)
      } else {
        setStatusMessage('')
      }
      const constrained = Math.max(1, Math.min(maxStock, parsed))
      setQuantity(constrained)
    }
  }

  const adjustQuantity = (amount) => {
    const maxStock = product?.quantity ?? 0
    if (maxStock <= 0) return
    // Decide against the current quantity rather than calling setState from
    // inside updater form, which would run a side effect during render.
    const next = quantity + amount
    if (next > maxStock) {
      setStatusMessage(STOCK_EXCEEDED_MESSAGE)
      setStockNoticeKey((n) => n + 1)
      setQuantity(maxStock)
      return
    }
    // A normal step clears a stale warning so the notice does not outlive the
    // condition that raised it.
    setStatusMessage('')
    setQuantity(Math.max(1, next))
  }

  // Action handlers
  const handleMainAddToCart = () => {
    if (!product) return
    setStatusMessage('')
    clearStatusMessage?.()
    handleAddToCartClick?.(product, quantity, { toggleExisting: false })
  }

  const handleMainWishlistToggle = () => {
    if (!product || isWishlistPending) return
    setStatusMessage('')
    clearStatusMessage?.()
    handleWishlistClick?.(product, { optimistic: true })
  }

  const handleRelatedAddToCart = (targetProduct) => {
    setStatusMessage('')
    clearStatusMessage?.()
    handleAddToCartClick?.(targetProduct, 1, { toggleExisting: false })
  }

  const handleRelatedWishlistToggle = (targetProduct) => {
    if (isWishlistPending) return
    setStatusMessage('')
    clearStatusMessage?.()
    handleWishlistClick?.(targetProduct, { optimistic: true })
  }

  const handleRelatedQuickBuy = (targetProduct) => {
    handleQuickBuyClick?.(targetProduct)
  }

  // Render States
  if (loading) {
    return (
      <>
        <MelanoLoader message="جاري تحميل تفاصيل المنتج..." minHeight="60vh" />
      </>
    )
  }

  if (error || !product) {
    return (
      <>
        <div className="product-details-error">
          <h2>عذراً، لم نتمكن من العثور على المنتج</h2>
          <p>{error || 'قد يكون المنتج غير متوفر حالياً أو تم حذفه.'}</p>
          <Link to="/collection">العودة إلى المجموعة</Link>
        </div>
      </>
    )
  }

  return (
    <>
      <div className="product-detail-container">
        {/* Breadcrumbs */}
        <ProductBreadcrumbs productTitle={product.title} />

        {/* Status Message Alert */}
        <ProductStatusMessage
          message={displayedStatusMessage === STOCK_EXCEEDED_MESSAGE ? '' : displayedStatusMessage}
        />

        {/* Stock ceiling notice — the same transient toast the cart raises, so a
            limit is reported identically wherever the shopper meets it. The
            error styling is reserved for the stock message; `displayedStatusMessage`
            also carries the add-to-cart confirmation, which is not an error and
            stays as the inline callout above. */}
        <Toast
          type="error"
          message={displayedStatusMessage === STOCK_EXCEEDED_MESSAGE ? displayedStatusMessage : ''}
          showKey={stockNoticeKey}
        />

        {/* Product Details Section */}
        <div className="product-detail-layout" data-testid="product-details-section">
          {/* Right Column: Images Gallery */}
          <ProductGallery
            product={product}
            images={images}
            activeImageIndex={activeImageIndex}
            onActiveImageChange={setActiveImageIndex}
          />

          {/* Left Column: Product Information */}
          <ProductInfoPanel
            product={product}
            quantity={quantity}
            hasDiscount={hasDiscount}
            discountPercent={discountPercent}
            currentPriceText={formatCurrency(product.price)}
            originalPriceText={formatCurrency(product.original_price)}
            addingProductId={addingProductId}
            cartProductIdSet={cartProductIdSet}
            isLoadingSession={isLoadingSession}
            isWishlistPending={isWishlistPending}
            isMainProductWishlisted={isMainProductWishlisted}
            onQuantityChange={handleQuantityChange}
            onQuantityAdjust={adjustQuantity}
            onAddToCart={handleMainAddToCart}
            onWishlistToggle={handleMainWishlistToggle}
          />
        </div>

        {/* Related Products Grid */}
        <RelatedProductsSection
          relatedProducts={formattedRelated}
          wishlistProductIdSet={wishlistProductIdSet}
          cartProductIdSet={cartProductIdSet}
          addingProductId={addingProductId}
          isLoadingSession={isLoadingSession}
          onQuickBuyClick={handleRelatedQuickBuy}
          onWishlistClick={handleRelatedWishlistToggle}
          onAddToCartClick={handleRelatedAddToCart}
        />
      </div>
    </>
  )
}

import { useEffect, useMemo, useState } from 'react'
import '../../styles/product-details.css'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { StorefrontLayout } from '../../components/layout/StorefrontLayout.jsx'
import { OptimizedImage } from '../../components/common/OptimizedImage.jsx'
import { useSeo } from '../../hooks/useSeo.js'
import { ProductCard } from '../../components/product/ProductCard.jsx'
import { MelanoLoader } from '../../components/common/MelanoLoader.jsx'
import { useAuthInterception } from '../../context/AuthBarrierContext.jsx'
import { useCart } from '../../context/CartContext.jsx'
import { useCartMembership } from '../../hooks/useCartMembership.js'
import { useAuthSession } from '../../hooks/useAuthSession.js'
import { addWishlistItem, removeWishlistItem, wishlistProductIds } from '../../services/wishlistService.js'
import {
  activeProductRows,
  formatCurrency,
  productCardFromRow,
  productImageUrlFallback,
  productRow,
} from '../../services/productService.js'

export default function ProductDetailsPage() {
  const { productId } = useParams()
  const navigate = useNavigate()

  // State Management
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [relatedProducts, setRelatedProducts] = useState([])
  const [activeImageIndex, setActiveImageIndex] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [statusMessage, setStatusMessage] = useState('')
  const [wishlistProductIdSet, setWishlistProductIdSet] = useState(() => new Set())
  const [isWishlistPending, setIsWishlistPending] = useState(false)

  // Context & Session Hooks
  const { user, isLoadingSession } = useAuthSession()
  const { addItem, cartItems, addingProductId } = useCart()
  const { handleAction } = useAuthInterception()

  useSeo({
    title: product ? product.title : 'جاري التحميل...',
    description: product ? (product.description ? product.description.substring(0, 160) : product.title) : 'جاري تحميل تفاصيل المنتج من ميلانو لمستحضرات التجميل الفاخرة.',
    canonicalUrl: product ? `https://melano.store/product/${product.id}` : undefined,
    ogType: 'product',
    ogImage: product ? (product.imageUrl || product.image_urls?.[0]) : undefined,
  })

  // Derived Values
  const cartProductIdSet = useCartMembership(cartItems)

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

  // Load wishlist items
  useEffect(() => {
    let isMounted = true

    async function loadWishlist() {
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

    loadWishlist()

    return () => {
      isMounted = false
    }
  }, [user])

  // Stepper functions
  const handleQuantityChange = (val) => {
    const maxStock = product?.quantity ?? 0
    if (maxStock <= 0) {
      setQuantity(1)
      return
    }
    const parsed = parseInt(val, 10)
    if (!isNaN(parsed)) {
      const constrained = Math.max(1, Math.min(maxStock, parsed))
      setQuantity(constrained)
    }
  }

  const adjustQuantity = (amount) => {
    const maxStock = product?.quantity ?? 0
    if (maxStock <= 0) return
    setQuantity((prev) => {
      const next = prev + amount
      return Math.max(1, Math.min(maxStock, next))
    })
  }

  // Action handlers
  const handleMainAddToCart = () => {
    if (!product) return
    setStatusMessage('')
    handleAction('ADD_TO_CART', product, async () => {
      try {
        await addItem(product, quantity)
        setStatusMessage('تمت إضافة المنتج إلى حقيبة التسوق.')
      } catch (err) {
        setStatusMessage(err.message || 'تعذر إضافة المنتج إلى حقيبة التسوق.')
      }
    })
  }

  const handleMainWishlistToggle = () => {
    if (!product || isWishlistPending) return
    setStatusMessage('')
    handleAction('ADD_TO_WISHLIST', product, async () => {
      setIsWishlistPending(true)
      const isCurrentlyWishlisted = isMainProductWishlisted
      // Optimistically update wishlist state
      setWishlistProductIdSet((prev) => {
        const next = new Set(prev)
        if (isCurrentlyWishlisted) {
          next.delete(product.id)
        } else {
          next.add(product.id)
        }
        return next
      })

      try {
        if (isCurrentlyWishlisted) {
          await removeWishlistItem({ productId: product.id, userId: user.id })
          setStatusMessage('تمت إزالة المنتج من المفضلة.')
        } else {
          await addWishlistItem({ productId: product.id, userId: user.id })
          setStatusMessage('تمت إضافة المنتج إلى المفضلة.')
        }
      } catch (err) {
        // Rollback optimistic update on error
        setWishlistProductIdSet((prev) => {
          const next = new Set(prev)
          if (isCurrentlyWishlisted) {
            next.add(product.id)
          } else {
            next.delete(product.id)
          }
          return next
        })
        setStatusMessage(err.message || 'تعذر تحديث المفضلة.')
      } finally {
        setIsWishlistPending(false)
      }
    })
  }

  const handleRelatedAddToCart = (targetProduct) => {
    setStatusMessage('')
    handleAction('ADD_TO_CART', targetProduct, async () => {
      try {
        await addItem(targetProduct, 1)
        setStatusMessage('تمت إضافة المنتج إلى حقيبة التسوق.')
      } catch (err) {
        setStatusMessage(err.message || 'تعذر إضافة المنتج إلى حقيبة التسوق.')
      }
    })
  }

  const handleRelatedWishlistToggle = (targetProduct) => {
    if (isWishlistPending) return
    setStatusMessage('')
    const isWishlisted = wishlistProductIdSet.has(targetProduct.id)
    handleAction('ADD_TO_WISHLIST', targetProduct, async () => {
      setIsWishlistPending(true)
      // Optimistically update wishlist state
      setWishlistProductIdSet((prev) => {
        const next = new Set(prev)
        if (isWishlisted) {
          next.delete(targetProduct.id)
        } else {
          next.add(targetProduct.id)
        }
        return next
      })

      try {
        if (isWishlisted) {
          await removeWishlistItem({ productId: targetProduct.id, userId: user.id })
          setStatusMessage('تمت إزالة المنتج من المفضلة.')
        } else {
          await addWishlistItem({ productId: targetProduct.id, userId: user.id })
          setStatusMessage('تمت إضافة المنتج إلى المفضلة.')
        }
      } catch (err) {
        // Rollback optimistic update on error
        setWishlistProductIdSet((prev) => {
          const next = new Set(prev)
          if (isWishlisted) {
            next.add(targetProduct.id)
          } else {
            next.delete(targetProduct.id)
          }
          return next
        })
        setStatusMessage(err.message || 'تعذر تحديث المفضلة.')
      } finally {
        setIsWishlistPending(false)
      }
    })
  }

  const handleRelatedQuickBuy = (targetProduct) => {
    handleAction('QUICK_BUY', targetProduct, () => {
      navigate(`/checkout/payment?quick_buy=${targetProduct.id}`)
    })
  }

  // Render States
  if (loading) {
    return (
      <StorefrontLayout>
        <MelanoLoader message="جاري تحميل تفاصيل المنتج..." minHeight="60vh" />
      </StorefrontLayout>
    )
  }

  if (error || !product) {
    return (
      <StorefrontLayout>
        <div className="product-details-error">
          <h2>عذراً، لم نتمكن من العثور على المنتج</h2>
          <p>{error || 'قد يكون المنتج غير متوفر حالياً أو تم حذفه.'}</p>
          <Link to="/collection">العودة إلى المجموعة</Link>
        </div>
      </StorefrontLayout>
    )
  }

  return (
    <StorefrontLayout>
      <div className="product-detail-container">
        {/* Breadcrumbs */}
        <nav className="product-breadcrumbs" aria-label="مسار الصفحة">
          <Link to="/">الرئيسية</Link>
          <span className="material-symbols-outlined separator mirror-rtl">chevron_right</span>
          <Link to="/collection">المنتجات</Link>
          <span className="material-symbols-outlined separator mirror-rtl">chevron_right</span>
          <span className="current">{product.title}</span>
        </nav>

        {/* Status Message Alert */}
        {statusMessage && (
          <div style={{
            padding: '1rem',
            marginBottom: '1.5rem',
            backgroundColor: 'var(--color-surface-container-low)',
            borderRight: '4px solid var(--color-primary)',
            color: 'var(--color-on-surface)',
            fontSize: 'var(--font-size-body-md)',
            borderRadius: 'var(--radius-sm)'
          }}>
            {statusMessage}
          </div>
        )}

        {/* Product Details Section */}
        <div className="product-detail-layout" data-testid="product-details-section">
          {/* Right Column: Images Gallery */}
          <div className="product-gallery">
            {/* Thumbnails list */}
            {images.length > 1 && (
              <div className="product-thumbnails">
                {images.map((imgUrl, idx) => (
                  <button
                    key={idx}
                    className={activeImageIndex === idx ? 'active' : ''}
                    onClick={() => setActiveImageIndex(idx)}
                    onMouseEnter={() => setActiveImageIndex(idx)}
                  >
                    <OptimizedImage src={imgUrl} alt={`${product.title} - لقطة ${idx + 1}`} width="96" height="120" sizes="96px" />
                  </button>
                ))}
              </div>
            )}

            {/* Main Display Image */}
            <div className="product-main-image product-image-zoom">
              {product.tags?.[0] && (
                <span className="badge-spotlight">{product.tags[0]}</span>
              )}
              <OptimizedImage src={images[activeImageIndex]} alt={product.title} width="600" height="750" loading="eager" fetchPriority="high" sizes="(max-width: 767px) 92vw, 600px" />
            </div>
          </div>

          {/* Left Column: Product Information */}
          <div className="product-info">
            {product.brand && <span className="brand-eyebrow">{product.brand}</span>}
            <h1>{product.title}</h1>

            {/* Metadata (Category, Collection, SKU) */}
            <div className="product-meta" style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap', alignItems: 'center' }}>
              {product.category && (
                <span className="category-badge">الفئة: {product.category}</span>
              )}
              {product.collection && (
                <span className="category-badge" style={{ background: 'var(--color-surface-container-high)', border: '1px solid var(--color-outline-variant)' }}>
                  المجموعة: {product.collection}
                </span>
              )}

            </div>

            {/* Pricing Details */}
            <div className="price-summary">
              <span className="current-price">{formatCurrency(product.price)}</span>
              {hasDiscount && (
                <>
                  <span className="original-price">{formatCurrency(product.original_price)}</span>
                  <span className="discount-badge">خصم {discountPercent}%</span>
                </>
              )}
            </div>

            {/* Description */}
            {product.description && <p className="description-text">{product.description}</p>}

            {/* Tags */}
            {product.tags && product.tags.length > 0 && (
              <div className="product-tags" style={{ display: 'flex', gap: 'var(--space-1)', flexWrap: 'wrap', marginTop: 'var(--space-1)' }}>
                {product.tags.map((tag, idx) => (
                  <span key={idx} style={{
                    fontSize: 'var(--font-size-label-sm)',
                    color: 'var(--color-primary)',
                    background: 'rgba(115, 92, 0, 0.05)',
                    padding: '0.1rem 0.5rem',
                    borderRadius: 'var(--radius-sm)'
                  }}>
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            {/* Stock Level display */}
            <div className="product-stock" style={{ fontSize: 'var(--font-size-label-md)', color: product.quantity <= 0 ? 'var(--color-error, #ba1a1a)' : product.quantity < 5 ? 'var(--color-primary)' : 'var(--color-on-surface-variant)', fontWeight: 600 }}>
              {product.quantity <= 0 ? (
                'نفد من المخزون'
              ) : product.quantity < 5 ? (
                `مخزون محدود للغاية: متبقي ${product.quantity} قطع فقط!`
              ) : (
                'متوفر في المخزون'
              )}
            </div>

            {/* Action buttons and Quantity Stepper */}
            <div className="action-block">
              <div className="stepper-row">
                <div className="quantity-stepper">
                  <button onClick={() => adjustQuantity(-1)} disabled={product.quantity <= 0 || quantity <= 1} aria-label="تقليل الكمية">
                    <span className="material-symbols-outlined">remove</span>
                  </button>
                  <input
                    type="number"
                    value={quantity}
                    onChange={(e) => handleQuantityChange(e.target.value)}
                    min="1"
                    max={product.quantity}
                    disabled={product.quantity <= 0}
                    aria-label="الكمية المطلوب شراؤها"
                  />
                  <button onClick={() => adjustQuantity(1)} disabled={product.quantity <= 0 || quantity >= product.quantity} aria-label="زيادة الكمية">
                    <span className="material-symbols-outlined">add</span>
                  </button>
                </div>

                <button
                  className="add-to-cart-btn"
                  onClick={handleMainAddToCart}
                  disabled={product.quantity <= 0 || addingProductId === product.id}
                >
                  {product.quantity <= 0 ? (
                    'نفد من المخزون'
                  ) : addingProductId === product.id ? (
                    'جاري الإضافة...'
                  ) : (
                    <>
                      أضف إلى السلة
                      <span className="material-symbols-outlined mirror-rtl">arrow_forward</span>
                    </>
                  )}
                </button>
              </div>

              {product.quantity > 0 && quantity >= product.quantity && (
                <div style={{
                  fontSize: 'var(--font-size-label-sm)',
                  color: 'var(--color-primary)',
                  marginTop: '0.25rem',
                  fontWeight: 500,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }} className="max-stock-alert">
                  <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>info</span>
                  لقد حددت أقصى كمية متوفرة في مخزوننا حالياً.
                </div>
              )}

              <button
                className={`wishlist-btn${isMainProductWishlisted ? ' wishlist-btn--active' : ''}`}
                onClick={handleMainWishlistToggle}
                disabled={isLoadingSession || isWishlistPending}
                aria-label={isMainProductWishlisted ? `حذف ${product.title} من المفضلة` : `إضافة ${product.title} إلى المفضلة`}
                aria-pressed={isMainProductWishlisted}
              >
                <span className="material-symbols-outlined" style={{ fontVariationSettings: isMainProductWishlisted ? "'FILL' 1" : "'FILL' 0" }}>
                  favorite
                </span>
                {isMainProductWishlisted ? 'موجود في قائمة المفضلة' : 'أضف إلى قائمة المفضلة'}
              </button>
            </div>
          </div>
        </div>

        {/* Related Products Grid */}
        {formattedRelated.length > 0 && (
          <div className="related-products-wrapper" data-testid="related-products-section">
            <h2>قد يعجبك أيضاً</h2>
            <div className="related-grid">
              {formattedRelated.map((relatedProd) => (
                <ProductCard
                  key={relatedProd.id}
                  product={relatedProd}
                  isWishlisted={wishlistProductIdSet.has(relatedProd.id)}
                  isWishlistDisabled={isLoadingSession}
                  isInCart={cartProductIdSet.has(relatedProd.id)}
                  isAddingToCart={addingProductId === relatedProd.id}
                  onQuickBuyClick={handleRelatedQuickBuy}
                  onWishlistClick={handleRelatedWishlistToggle}
                  onAddToCartClick={handleRelatedAddToCart}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </StorefrontLayout>
  )
}

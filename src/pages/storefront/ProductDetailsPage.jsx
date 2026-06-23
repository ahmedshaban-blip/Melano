import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { StorefrontLayout } from '../../components/layout/StorefrontLayout.jsx'
import { ProductCard } from '../../components/product/ProductCard.jsx'
import { useAuthInterception } from '../../context/AuthBarrierContext.jsx'
import { useCart } from '../../context/CartContext.jsx'
import { useAuthSession } from '../../hooks/useAuthSession.js'
import { addWishlistItem, wishlistProductIds } from '../../services/wishlistService.js'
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
  const [selectedSize, setSelectedSize] = useState('30 مل')
  const [quantity, setQuantity] = useState(1)
  const [activeTab, setActiveTab] = useState('description')
  const [statusMessage, setStatusMessage] = useState('')
  const [wishlistProductIdSet, setWishlistProductIdSet] = useState(() => new Set())

  // Context & Session Hooks
  const { user, isLoadingSession } = useAuthSession()
  const { addItem, cartItems, addingProductId } = useCart()
  const { handleAction } = useAuthInterception()

  // Derived Values
  const cartProductIdSet = useMemo(() => new Set(cartItems.map((item) => item.product.id)), [cartItems])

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
          let finalRelated = categoryRelated
          if (finalRelated.length < 4) {
            const otherRelated = activeRows.filter(
              (row) => row.category !== prodData.category && row.id !== prodData.id
            )
            finalRelated = [...finalRelated, ...otherRelated].slice(0, 4)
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
    const parsed = parseInt(val, 10)
    if (!isNaN(parsed) && parsed >= 1) {
      setQuantity(parsed)
    }
  }

  const adjustQuantity = (amount) => {
    setQuantity((prev) => Math.max(1, prev + amount))
  }

  // Action handlers
  const handleMainAddToCart = () => {
    if (!product) return
    setStatusMessage('')
    handleAction('ADD_TO_CART', product, () => {
      addItem(product, quantity)
      setStatusMessage('تمت إضافة المنتج إلى حقيبة التسوق.')
    })
  }

  const handleMainWishlistToggle = () => {
    if (!product) return
    setStatusMessage('')
    handleAction('ADD_TO_WISHLIST', product, async () => {
      if (isMainProductWishlisted) {
        setStatusMessage('المنتج موجود بالفعل في المفضلة.')
        return
      }
      try {
        await addWishlistItem({ productId: product.id, userId: user.id })
        setWishlistProductIdSet((prev) => new Set(prev).add(product.id))
        setStatusMessage('تمت إضافة المنتج إلى المفضلة.')
      } catch (err) {
        setStatusMessage(err.message || 'تعذر إضافة المنتج إلى المفضلة.')
      }
    })
  }

  const handleRelatedAddToCart = (targetProduct) => {
    setStatusMessage('')
    handleAction('ADD_TO_CART', targetProduct, () => {
      addItem(targetProduct)
      setStatusMessage('تمت إضافة المنتج إلى حقيبة التسوق.')
    })
  }

  const handleRelatedWishlistToggle = (targetProduct) => {
    setStatusMessage('')
    const isWishlisted = wishlistProductIdSet.has(targetProduct.id)
    handleAction('ADD_TO_WISHLIST', targetProduct, async () => {
      if (isWishlisted) {
        setStatusMessage('المنتج موجود بالفعل في المفضلة.')
        return
      }
      try {
        await addWishlistItem({ productId: targetProduct.id, userId: user.id })
        setWishlistProductIdSet((prev) => new Set(prev).add(targetProduct.id))
        setStatusMessage('تمت إضافة المنتج إلى المفضلة.')
      } catch (err) {
        setStatusMessage(err.message || 'تعذر إضافة المنتج إلى المفضلة.')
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
        <div className="product-details-loading">
          <div className="spinner"></div>
          <p>جاري تحميل تفاصيل المنتج...</p>
        </div>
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
        <div className="product-detail-layout">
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
                    <img src={imgUrl} alt={`${product.title} - لقطة ${idx + 1}`} />
                  </button>
                ))}
              </div>
            )}

            {/* Main Display Image */}
            <div className="product-main-image product-image-zoom">
              {product.tags?.[0] && (
                <span className="badge-spotlight">{product.tags[0]}</span>
              )}
              <img src={images[activeImageIndex]} alt={product.title} />
            </div>
          </div>

          {/* Left Column: Product Information */}
          <div className="product-info">
            <span className="brand-eyebrow">{product.brand || 'ميلانو'}</span>
            <h1>{product.title}</h1>

            {/* Ratings & Category */}
            <div className="rating-summary">
              <div className="stars">
                <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                <span className="material-symbols-outlined">star_half</span>
              </div>
              <span className="rating-count">(128 تقييم)</span>
              <span className="category-badge">الفئة: {product.category}</span>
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
            <p className="description-text">{product.description}</p>

            {/* Sizes selector */}
            <div className="sizes-section">
              <span className="title">الحجم</span>
              <div className="size-buttons">
                <button
                  className={selectedSize === '30 مل' ? 'active' : ''}
                  onClick={() => setSelectedSize('30 مل')}
                >
                  30 مل
                </button>
                <button
                  className={selectedSize === '50 مل' ? 'active' : ''}
                  onClick={() => setSelectedSize('50 مل')}
                >
                  50 مل
                </button>
              </div>
            </div>

            {/* Action buttons and Quantity Stepper */}
            <div className="action-block">
              <div className="stepper-row">
                <div className="quantity-stepper">
                  <button onClick={() => adjustQuantity(-1)} aria-label="تقليل الكمية">
                    <span className="material-symbols-outlined">remove</span>
                  </button>
                  <input
                    type="number"
                    value={quantity}
                    onChange={(e) => handleQuantityChange(e.target.value)}
                    min="1"
                    aria-label="الكمية المطلوب شراؤها"
                  />
                  <button onClick={() => adjustQuantity(1)} aria-label="زيادة الكمية">
                    <span className="material-symbols-outlined">add</span>
                  </button>
                </div>

                <button
                  className="add-to-cart-btn"
                  onClick={handleMainAddToCart}
                  disabled={addingProductId === product.id}
                >
                  {addingProductId === product.id ? (
                    'جاري الإضافة...'
                  ) : (
                    <>
                      أضف إلى السلة
                      <span className="material-symbols-outlined mirror-rtl">arrow_forward</span>
                    </>
                  )}
                </button>
              </div>

              <button
                className="wishlist-btn"
                onClick={handleMainWishlistToggle}
                disabled={isLoadingSession}
              >
                <span className="material-symbols-outlined" style={{ fontVariationSettings: isMainProductWishlisted ? "'FILL' 1" : "'FILL' 0" }}>
                  favorite
                </span>
                {isMainProductWishlisted ? 'موجود في قائمة الأمنيات' : 'أضف إلى قائمة الأمنيات'}
              </button>
            </div>

            {/* Product Benefits list */}
            <div className="benefits-section">
              <div className="benefit-item">
                <span className="material-symbols-outlined">verified</span>
                <div>
                  <strong>مختبر جلدياً</strong>
                  <span>لا يسبب الحساسية ومناسب لأنواع البشرة الحساسة.</span>
                </div>
              </div>
              <div className="benefit-item">
                <span className="material-symbols-outlined">local_shipping</span>
                <div>
                  <strong>شحن سريع مجاني</strong>
                  <span>على جميع الطلبات التي تزيد عن 150 EGP. يتم التسليم في تغليف فاخر.</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Detailed Tabs Section */}
        <div className="product-tabs-wrapper">
          <div className="tabs-nav">
            <button
              className={activeTab === 'description' ? 'active' : ''}
              onClick={() => setActiveTab('description')}
            >
              الوصف
            </button>
            <button
              className={activeTab === 'ingredients' ? 'active' : ''}
              onClick={() => setActiveTab('ingredients')}
            >
              المكونات
            </button>
            <button
              className={activeTab === 'usage' ? 'active' : ''}
              onClick={() => setActiveTab('usage')}
            >
              طريقة الاستخدام
            </button>
          </div>

          <div className="tabs-layout">
            {activeTab === 'description' && (
              <div className="tab-text-content">
                <h3>فن النضارة</h3>
                <p>
                  تم ابتكاره في أتيليه ميلانو الخاص بنا، ويمثل هذا المنتج الفاخر ركيزة أساسية في روتين العناية بالبشرة
                  الحديث. صُمم لاستعادة النضارة وشد ملمس البشرة وتوفير ترطيب عميق لمظهر شبابي متجدد مستوحى من الحرفية
                  الإيطالية الفائقة.
                </p>
                <ul>
                  <li>98% لاحظن ترطيباً فورياً ونعومة فائقة.</li>
                  <li>85% لاحظن تقليلاً مرئياً للخطوط الدقيقة والتجاعيد خلال 14 يوماً.</li>
                  <li>100% أبلغن عن تعزيز ملحوظ في إشراقة وتوهج البشرة.</li>
                </ul>
              </div>
            )}

            {activeTab === 'ingredients' && (
              <div className="tab-text-content">
                <h3>المكونات النشطة الفاخرة</h3>
                <p>
                  يحتوي هذا المستحضر على تركيبة حصرية غنية بجزيئات الذهب النقي عيار 24 لتعزيز نضارة البشرة، وحمض
                  الهيالورونيك ثلاثي الأبعاد لترطيب طبقات البشرة المختلفة بعمق. بالإضافة إلى خلاصة زهرة الفاوانيا البيضاء
                  وببتيدات الكولاجين النباتية لمرونة مضاعفة.
                </p>
                <ul>
                  <li>ذهب خالص عيار 24 قيراط للإشراق والتوهج.</li>
                  <li>حمض الهيالورونيك ثلاثي الأبعاد لترطيب فوري وعميق.</li>
                  <li>خلاصة زهرة الفاوانيا البيضاء والنياسيناميد لتوحيد لون البشرة.</li>
                </ul>
              </div>
            )}

            {activeTab === 'usage' && (
              <div className="tab-text-content">
                <h3>طقوس الجمال اليومية</h3>
                <p>
                  للحصول على أفضل النتائج التجميلية والعلاجية، اتبعي طقوس العناية اليومية التالية صباحاً ومساءً على بشرة
                  نظيفة تماماً.
                </p>
                <ul>
                  <li>ضعي 3-4 قطرات من السيروم/المستحضر على راحة يدكِ.</li>
                  <li>وزعي السيروم بلطف على كامل الوجه والرقبة بحركات دائرية تصاعدية.</li>
                  <li>انتظري دقيقة واحدة للامتصاص الكامل قبل وضع كريم الترطيب المفضل لديكِ.</li>
                </ul>
              </div>
            )}

            <div className="tab-image-frame">
              <img
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuA6QqHlEa2nOKfYsirEhJ3zRse7GUSTfe535yzRqSPpocL6AWHjAy2O8vNREsDQTlO8KhGkZq6naDgK2PZHsjD4__DH7ObdvwL9lCzbafRG2BkVGb23nXs6D0CLckLGSON-cGwAdiw2UVpk5jqjh38GnMCZo-NOSC0vQix3-2jGWvHVi2TwvES41aJHAsnbcnvgKADMmfvhuIvXw5hO4jhwExbIo5VvIHVvv4Jmj3uWQmED8u1bzdZFs_5RWyOJd4nosNwr2Cv9P98"
                alt="قوام المستحضر الفاخر"
              />
            </div>
          </div>
        </div>

        {/* Customer Reviews Section */}
        <div className="reviews-section">
          <div className="reviews-header">
            <div>
              <h2>تقييمات العملاء</h2>
              <div className="rating-aggregate">
                <span className="rating-average">4.8</span>
                <div className="stars">
                  <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                  <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                  <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                  <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                  <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                </div>
                <span className="rating-total">بناءً على 128 تقييم</span>
              </div>
            </div>
            <button className="write-review-btn">اكتب تقييماً</button>
          </div>

          <div className="reviews-grid">
            {/* Review 1 */}
            <div className="review-card">
              <div className="review-header-info">
                <span className="reviewer-name">أليساندرا م.</span>
                <span className="reviewer-status">مشتري مؤكد</span>
              </div>
              <div className="stars">
                <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
              </div>
              <span className="review-title">تحول كامل!</span>
              <p className="review-text">
                "لقد جربت العديد من السيرومات الفاخرة، ولكن مستحضرات ميلانو في مستوى آخر تماماً. بشرتي تبدو كالحرير والنضارة لا تنكر."
              </p>
            </div>

            {/* Review 2 */}
            <div className="review-card">
              <div className="review-header-info">
                <span className="reviewer-name">جوفانا ل.</span>
                <span className="reviewer-status">مشتري مؤكد</span>
              </div>
              <div className="stars">
                <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 0" }}>star</span>
              </div>
              <span className="review-title">يستحق كل جنيه</span>
              <p className="review-text">
                "القوام غني ومع ذلك يمتص بشكل رائع. التركيبة تعطي توهجاً رائعاً للبشرة تحت المكياج."
              </p>
            </div>

            {/* Review 3 */}
            <div className="review-card">
              <div className="review-header-info">
                <span className="reviewer-name">بياتريس ف.</span>
                <span className="reviewer-status">مشتري مؤكد</span>
              </div>
              <div className="stars">
                <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
              </div>
              <span className="review-title">التميز الإيطالي</span>
              <p className="review-text">
                "أحب التغليف الفاخر بقدر ما أحب المنتج نفسه. يبدو مذهلاً على طاولة الزينة الخاصة بي ويعمل العجائب لبشرتي المتعبة."
              </p>
            </div>
          </div>
        </div>

        {/* Related Products Grid */}
        {formattedRelated.length > 0 && (
          <div className="related-products-wrapper">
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

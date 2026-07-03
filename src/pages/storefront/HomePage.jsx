import { useEffect, useState, useMemo, useRef } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { StorefrontLayout } from '../../components/layout/StorefrontLayout.jsx'
import { ProductCard } from '../../components/product/ProductCard.jsx'
import { useAuthInterception } from '../../context/AuthBarrierContext.jsx'
import { useAuthSession } from '../../hooks/useAuthSession.js'
import { useCart } from '../../context/CartContext.jsx'
import { addWishlistItem, removeWishlistItem, wishlistProductIds } from '../../services/wishlistService.js'
import {
  activeProductRows,
  productCardFromRow,
} from '../../services/productService.js'
import { fetchCustomerServicePhone } from '../../services/cartService.js'


const heroImage =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuCkmZEE1qwVurJY2QRq0pj_JaHGzjfGA81_Q8rW2JkljDAr4E7-wqun7HaKM1pt-KCdsHf_x0mZNhXmwoBtw31qavJ4ldp1L-7WscpqNmic1xR2mzws7emqBUlVHkj0G3FMx4YbWF6GdktwkhMWZSgiZqML73IMHOKHRqFJIBb4eY1gwu8GOwchVdMok0ixScycEqjeZJn36LpQPsEg_GuHmiyUGpO36rux99f1DKfIhLmFmFIGh3DoyIzHjXrI0x75pIiEcB_XGNE'

const promoImage =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuD_TssFeBgoISHBNbUoZKLyqK3dVuLCd-rCdlBU1Wb8IL9BgDBjlMtK3CO5WDsCEGSLFCYpCpn77e-TMRClQ3LPw0DuwN-7BsMihzWI-hPOzRDZ8J2ad9eyQNs3R6Qhk9pxfF21ksERe-YpbtMhO_iIT4xxKtHfJonC3eUtIfdybKGDT8YAheLpJ27yr3k86dlv8AqXWir3GZc8sMI2INcWaY-HFUOTT111QTw99oa-d3clKJh8Dwj2fSIRxm1tWnjV1bIAdS5mKPY'

const categoryImageMap = {
  'العناية بالبشرة': 'https://lh3.googleusercontent.com/aida-public/AB6AXuADmqENhLxY9y0Ybi_2NEbswLvQDRDFziIm4QWUH1N-NczssOtSoZ6dfswx4EtU0ijESozjn0HMa3ZjEHIFV46Vl5-9K75YGpzED0EsMecCJ8WjOJcFw9QIFYEQ0j5qorMojIjm72E99lryZUDG4mzTeUskp4AKxD3A4F4A5kY9d5n9Tvd2xhFuunXfnAr6o8pBOKak3lMqaxi45Bc2zl20WFHdBvcYDVAYaOrbQUzgAC8ONEf-J4qnnz4OKKTdUyApGytffFfNj8I',
  'مكياج': 'https://lh3.googleusercontent.com/aida-public/AB6AXuBjRE2abNGkURWejcNUB1JWvenF0d31Ff1W7o9KEy07kEGPZ4gpOiJ3OjrhWtxkALsqd2gPX09DhtsRGh4MKI8qskJChNVKGVObpBTYN6UllVY81jJ7lOSVB1uMnIgnlWhDV-Xg0b6ldA2eatbLbqd8tN53e9NZ15mjZgy6Lg2ewB3rNdHz6VKyPYxHZwGsLcC1m0o8RSWSmE01Nm7j3BAYQ5ZRTBgreYejQtpB5sr-LuS7vFqO542aKpmg3vSkKDd81lo6e8xMh2M',
  'المكياج': 'https://lh3.googleusercontent.com/aida-public/AB6AXuBjRE2abNGkURWejcNUB1JWvenF0d31Ff1W7o9KEy07kEGPZ4gpOiJ3OjrhWtxkALsqd2gPX09DhtsRGh4MKI8qskJChNVKGVObpBTYN6UllVY81jJ7lOSVB1uMnIgnlWhDV-Xg0b6ldA2eatbLbqd8tN53e9NZ15mjZgy6Lg2ewB3rNdHz6VKyPYxHZwGsLcC1m0o8RSWSmE01Nm7j3BAYQ5ZRTBgreYejQtpB5sr-LuS7vFqO542aKpmg3vSkKDd81lo6e8xMh2M',
  'عطور': 'https://lh3.googleusercontent.com/aida-public/AB6AXuDua4iV3DfaSHaBIXp4Ei6i2wXUhutt3OFQyam47Ty_ybAck_kUgyspl7c2mcf2QWk2TXgspxjzqRFf175xyHFVMpZhd5o9GtO52nO7niq098b2rCB6HRaW-85HeTTeUoPz4biDoXrwThZw9rC-Q8bHJaLMkRLIfvIC9dC51yJghmArx4hemsFkqVCS8x5OV9ZZbq3IV8S15d3KqWD0zxroqfVmu5d8-rC7EPrjZ41Q-_4Usb67PdqjuRDKJJAmVIyMrDJDVIWfEWo',
  'العطور': 'https://lh3.googleusercontent.com/aida-public/AB6AXuDua4iV3DfaSHaBIXp4Ei6i2wXUhutt3OFQyam47Ty_ybAck_kUgyspl7c2mcf2QWk2TXgspxjzqRFf175xyHFVMpZhd5o9GtO52nO7niq098b2rCB6HRaW-85HeTTeUoPz4biDoXrwThZw9rC-Q8bHJaLMkRLIfvIC9dC51yJghmArx4hemsFkqVCS8x5OV9ZZbq3IV8S15d3KqWD0zxroqfVmu5d8-rC7EPrjZ41Q-_4Usb67PdqjuRDKJJAmVIyMrDJDVIWfEWo',
  'العناية بالشعر': 'https://images.unsplash.com/photo-1535585209827-a15fcdbc4c2d?q=80&w=600&auto=format&fit=crop',
  'مستلزمات الأطفال': 'https://images.unsplash.com/photo-1617897903246-719242758050?q=80&w=600&auto=format&fit=crop',
  'مستلزمات الاطفال': 'https://images.unsplash.com/photo-1617897903246-719242758050?q=80&w=600&auto=format&fit=crop',
  'إكسسوارات': 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?q=80&w=600&auto=format&fit=crop',
  'الإكسسوارات': 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?q=80&w=600&auto=format&fit=crop',
}




const brandNames = [
  'شيجلام',
  'فيكتوريا سيكريت',
  'باث اند بودي',
  'لوريال',
]

function CategoryCards({ categories, isLoading }) {
  return (
    <section className="home-section">
      <div className="home-container">
        <div className="home-section-heading">
          <h2>مجموعات مختارة</h2>
          <Link to="/collection">عرض الكل ←</Link>
        </div>
        {isLoading ? (
          <p style={{ textAlign: 'center', color: 'var(--color-on-surface-variant)', fontFamily: 'var(--font-body)', fontSize: 'var(--font-size-body-md)' }}>جاري تحميل المجموعات...</p>
        ) : categories.length === 0 ? (
          <div style={{
            display: 'grid',
            placeItems: 'center',
            textAlign: 'center',
            padding: 'var(--space-10) var(--space-6)',
            background: 'linear-gradient(135deg, var(--color-surface-container-low) 0%, var(--color-surface-container) 100%)',
            border: '1px solid rgba(208, 197, 175, 0.2)',
            borderRadius: 'var(--radius-lg)',
            gap: 'var(--space-3)',
            marginBlock: 'var(--space-4)',
          }}>
            <div style={{
              width: '4.5rem',
              height: '4.5rem',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, rgba(115,92,0,0.12) 0%, rgba(212,175,55,0.08) 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '1px solid rgba(212,175,55,0.18)',
            }}>
              <span className="material-symbols-outlined" style={{ fontSize: '2rem', color: 'var(--color-primary)' }}>
                explore
              </span>
            </div>
            <h3 style={{
              fontFamily: 'var(--font-heading)',
              fontSize: 'var(--font-size-headline-sm)',
              color: 'var(--color-primary)',
              margin: 0,
            }}>
              المجموعات قادمة قريباً
            </h3>
            <p style={{
              maxWidth: '22rem',
              fontSize: 'var(--font-size-body-md)',
              color: 'var(--color-on-surface-variant)',
              lineHeight: 1.7,
              margin: 0,
            }}>
              نجهّز لك تشكيلات مميزة من كل الفئات. ترقبي الإطلاق قريباً.
            </p>
          </div>
        ) : (
          <div className="home-category-grid">
            {categories.map((category) => (
              <Link className="home-category-card" key={category.id} to={`/collection?category=${encodeURIComponent(category.title)}`}>
                <img src={category.image} alt={category.title} loading="lazy" />
                <span className="home-card-shade" />
                <div>
                  <h3>{category.title}</h3>
                  <p>{category.cta}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

function ArrivalGrid({
  products,
  isLoading,
  wishlistProductIdSet,
  isLoadingSession,
  cartProductIdSet,
  addingProductId,
  onQuickBuyClick,
  onWishlistClick,
  onAddToCartClick
}) {
  return (
    <section className="home-section home-section--muted">
      <div className="home-container">
        <header className="home-centered-heading">
          <p>أحدث الابتكارات</p>
          <h2>وصل حديثاً</h2>
        </header>
        {isLoading ? (
          <p style={{ textAlign: 'center', color: 'var(--color-on-surface-variant)', fontFamily: 'var(--font-body)', fontSize: 'var(--font-size-body-md)' }}>جاري تحميل المنتجات...</p>
        ) : products.length === 0 ? (
          <div style={{
            display: 'grid',
            placeItems: 'center',
            textAlign: 'center',
            padding: 'var(--space-10) var(--space-6)',
            background: 'var(--color-surface-container-low)',
            border: '1px dashed rgba(208, 197, 175, 0.35)',
            borderRadius: 'var(--radius-lg)',
            gap: 'var(--space-3)',
            marginBlock: 'var(--space-4)',
          }}>
            <div style={{
              width: '4.5rem',
              height: '4.5rem',
              borderRadius: '50%',
              background: 'rgba(115,92,0,0.08)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '1px dashed rgba(212,175,55,0.3)',
            }}>
              <span className="material-symbols-outlined" style={{ fontSize: '2rem', color: 'var(--color-primary)' }}>
                new_releases
              </span>
            </div>
            <h3 style={{
              fontFamily: 'var(--font-heading)',
              fontSize: 'var(--font-size-headline-sm)',
              color: 'var(--color-primary)',
              margin: 0,
            }}>
              لا توجد منتجات جديدة بعد
            </h3>
            <p style={{
              maxWidth: '22rem',
              fontSize: 'var(--font-size-body-md)',
              color: 'var(--color-on-surface-variant)',
              lineHeight: 1.7,
              margin: 0,
            }}>
              نعمل على إضافة أحدث المنتجات إلى المتجر. تابعنا لتعرف أول بأول بالمنتجات الجديدة.
            </p>
          </div>
        ) : (
          <div className="home-arrivals-grid">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isWishlisted={wishlistProductIdSet.has(product.id)}
                isWishlistDisabled={isLoadingSession}
                isInCart={cartProductIdSet.has(product.id)}
                isAddingToCart={addingProductId === product.id}
                onQuickBuyClick={onQuickBuyClick}
                onWishlistClick={onWishlistClick}
                onAddToCartClick={onAddToCartClick}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}


function PromotionBanner() {
  return (
    <section className="home-promo">
      <img src={promoImage} alt="إطلالة جمالية فاخرة بروتين مكياج وعناية متكامل" loading="lazy" />
      <span />
      <div className="home-promo__content">
        <h2>اختيارات ميلانو اليومية</h2>
        <p>اكتشفي منتجات العناية والمكياج والعطور المتوفرة الآن، واختاري ما يناسب روتينك من أحدث إضافات المتجر.</p>
        <Link to="/collection">تسوقي المنتجات المتوفرة</Link>
      </div>
    </section>
  )
}

function SaleGrid({
  products,
  isLoading,
  wishlistProductIdSet,
  isLoadingSession,
  cartProductIdSet,
  addingProductId,
  onQuickBuyClick,
  onWishlistClick,
  onAddToCartClick
}) {
  return (
    <section className="home-section">
      <div className="home-container">
        <div className="home-section-heading">
          <h2>عروض الموسم</h2>
          <Link to="/offers">تسوقي كل التخفيضات</Link>
        </div>
        {isLoading ? (
          <p style={{ textAlign: 'center', color: 'var(--color-on-surface-variant)', fontFamily: 'var(--font-body)', fontSize: 'var(--font-size-body-md)' }}>جاري تحميل العروض...</p>
        ) : products.length === 0 ? (
          <div style={{
            display: 'grid',
            placeItems: 'center',
            textAlign: 'center',
            padding: 'var(--space-10) var(--space-6)',
            background: 'linear-gradient(135deg, var(--color-surface-container-low) 0%, var(--color-surface-container) 100%)',
            border: '1px solid rgba(208, 197, 175, 0.2)',
            borderRadius: 'var(--radius-lg)',
            gap: 'var(--space-3)',
            marginBlock: 'var(--space-4)',
          }}>
            <div style={{
              width: '4.5rem',
              height: '4.5rem',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, rgba(115,92,0,0.12) 0%, rgba(212,175,55,0.08) 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '1px solid rgba(212,175,55,0.18)',
            }}>
              <span className="material-symbols-outlined" style={{ fontSize: '2rem', color: 'var(--color-primary)' }}>
                local_offer
              </span>
            </div>
            <h3 style={{
              fontFamily: 'var(--font-heading)',
              fontSize: 'var(--font-size-headline-sm)',
              color: 'var(--color-primary)',
              margin: 0,
            }}>
              عروض الموسم قادمة قريباً
            </h3>
            <p style={{
              maxWidth: '22rem',
              fontSize: 'var(--font-size-body-md)',
              color: 'var(--color-on-surface-variant)',
              lineHeight: 1.7,
              margin: 0,
            }}>
              نعمل على تحضير أفضل العروض الموسمية والتخفيضات الحصرية. ترقب المفاجآت قريباً.
            </p>
            <a
              href="/collection"
              className="button button--primary"
              style={{ marginTop: 'var(--space-1)', textDecoration: 'none' }}
            >
              تصفحي المجموعة الكاملة
            </a>
          </div>
        ) : (
          <div className="home-sale-grid">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isWishlisted={wishlistProductIdSet.has(product.id)}
                isWishlistDisabled={isLoadingSession}
                isInCart={cartProductIdSet.has(product.id)}
                isAddingToCart={addingProductId === product.id}
                onQuickBuyClick={onQuickBuyClick}
                onWishlistClick={onWishlistClick}
                onAddToCartClick={onAddToCartClick}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

function BrandsMarquee() {
  const trackRef = useRef(null)

  useEffect(() => {
    const track = trackRef.current
    if (!track) return

    let pos = 0
    let rafId
    const speed = 0.6 // pixels per frame (~30s feel at 60fps for typical widths)

    function step() {
      pos += speed
      const halfWidth = track.scrollWidth / 2
      if (pos >= halfWidth) {
        pos -= halfWidth
      }
      track.style.transform = `translateX(${pos}px)`
      rafId = requestAnimationFrame(step)
    }

    rafId = requestAnimationFrame(step)
    return () => cancelAnimationFrame(rafId)
  }, [])

  return (
    <section className="home-brands" aria-label="العلامات التجارية">
      <div ref={trackRef}>
        {[...brandNames, ...brandNames].map((brandName, index) => (
          <span key={`${brandName}-${index}`}>{brandName}</span>
        ))}
      </div>
    </section>
  )
}

function getWhatsAppPhone(rawPhone) {
  const cleaned = (rawPhone || '').replace(/\s+/g, '')
  if (cleaned.startsWith('0')) {
    return '2' + cleaned
  }
  return cleaned
}

function BeautyConsultation({ customerPhone }) {
  return (
    <section className="home-newsletter">
      <div>
        <h2>استشارة جمالية مخصصة</h2>
        <p>هل تحتاجين لمساعدة في اختيار المنتجات المناسبة لنوع بشرتك؟ تواصلي معنا فوراً للحصول على استشارة فورية ومجانية.</p>
        <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'center' }}>
          <a
            href={`https://wa.me/${getWhatsAppPhone(customerPhone)}`}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              padding: '1rem 2.5rem',
              border: '1px solid var(--color-primary, #735c00)',
              color: '#ffffff',
              background: 'var(--color-primary, #735c00)',
              fontSize: 'var(--font-size-label-md)',
              fontWeight: '700',
              letterSpacing: '0.12em',
              textDecoration: 'none',
              transition: 'background-color 180ms ease'
            }}
            onMouseOver={(e) => e.currentTarget.style.background = '#5e4b00'}
            onMouseOut={(e) => e.currentTarget.style.background = 'var(--color-primary, #735c00)'}
          >
            اطلب الاستشارة الآن عبر واتساب
          </a>
        </div>
      </div>
    </section>
  )
}

function HomeFooter({ customerPhone }) {
  return (
    <footer className="home-footer">
      <div className="home-footer__grid">
        <section>
          <h2>MELANO</h2>
          <p>نرتقي بالجمال والفخامة الحديثة.</p>
          <div className="home-socials">
            <a href="https://www.instagram.com/milanoaccessories1?igsh=cHYycWxjZWZ30Xpy" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-instagram"><rect width="20" height="20" x="2" y="2" rx="5" ry="5" /><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /><line x1="17.5" x2="17.51" y1="6.5" y2="6.5" /></svg>
            </a>
            <a href="https://www.facebook.com/share/1CrKpjG7uF/?mibextid=wwXIfr" target="_blank" rel="noopener noreferrer" aria-label="Facebook">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-facebook"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" /></svg>
            </a>
          </div>
        </section>
        <section>
          <h3>تسوق</h3>
          <Link to="/collection">العناية بالبشرة</Link>
          <Link to="/collection">المكياج</Link>
          <Link to="/collection">العطور</Link>
          <Link to="/collection">العناية بالجسم</Link>
        </section>
        <section>
          <h3>المساعدة</h3>
          <a href={`https://wa.me/${getWhatsAppPhone(customerPhone)}`} target="_blank" rel="noopener noreferrer">خدمة العملاء</a>
          <Link to="/terms">شروط الخدمة</Link>
          <Link to="/privacy-policy">سياسة الخصوصية</Link>
        </section>
        <section>
          <h3>اتصل بنا</h3>
          <p>شارع معمل الشمس المتفرع من شارع الجمهورية او السلام بجوار المدرسة الانجيلية</p>
          <p>contact@melanocosmetics.com</p>
          <p dir="ltr" style={{ textAlign: 'right' }}>{customerPhone}</p>
        </section>
      </div>
      <p className="home-footer__copyright">© 2026 ميلانو لمستحضرات التجميل الفاخرة. جميع الحقوق محفوظة.</p>
    </footer>
  )
}

export default function HomePage() {
  const [products, setProducts] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [homeErrorMessage, setHomeErrorMessage] = useState('')
  const [customerPhone, setCustomerPhone] = useState('01013857887')
  const [wishlistProductIdSet, setWishlistProductIdSet] = useState(() => new Set())
  const [wishlistMessage, setWishlistMessage] = useState('')

  const navigate = useNavigate()
  const { isLoadingSession, user } = useAuthSession()
  const { addItem, removeItem, cartItems, addingProductId } = useCart()
  const { handleAction } = useAuthInterception()
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  const cartProductIdSet = useMemo(() => new Set(cartItems.map((item) => item.product.id)), [cartItems])

  useEffect(() => {
    let isMounted = true

    fetchCustomerServicePhone()
      .then((phone) => {
        if (isMounted) setCustomerPhone(phone)
      })
      .catch((err) => console.error('Failed to load phone number:', err))

    async function loadProducts() {
      try {
        const activeProducts = await activeProductRows()
        if (isMounted) {
          setProducts(activeProducts)
        }
      } catch (err) {
        if (isMounted) {
          setHomeErrorMessage(err.message || 'تعذر تحميل المنتجات.')
        }
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }

    loadProducts()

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
          setWishlistMessage('تم حذف المنتج من المفضلة.')
        } catch (err) {
          console.error(err)
          setWishlistMessage('تعذر إزالة المنتج من المفضلة.')
        }
      } else {
        try {
          await addWishlistItem({ productId: product.id, userId: user.id })
          setWishlistProductIdSet((currentIds) => new Set(currentIds).add(product.id))
          setWishlistMessage('تمت إضافة المنتج إلى المفضلة.')
        } catch (err) {
          console.error(err)
          setWishlistMessage('تعذر إضافة المنتج إلى المفضلة.')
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
          setWishlistMessage('تمت إزالة المنتج من حقيبة التسوق.')
        } catch (err) {
          console.error(err)
          setWishlistMessage('تعذر إزالة المنتج من حقيبة التسوق.')
        }
      } else {
        try {
          await addItem(product)
          setWishlistMessage('تمت إضافة المنتج إلى حقيبة التسوق.')
        } catch (err) {
          console.error(err)
          setWishlistMessage('تعذر إضافة المنتج إلى حقيبة التسوق.')
        }
      }
    })
  }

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
    const image = categoryImageMap[catName] || 'https://images.unsplash.com/photo-1522335939887-82a15e21106a?q=80&w=600&auto=format&fit=crop'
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

  return (
    <StorefrontLayout>
      <div className="home-page" dir="rtl">
        <header className="home-hero">
          <img src={heroImage} alt="خلفية مستحضرات تجميل فاخرة" />
          <span className="home-hero__overlay" />
          <div className="home-container home-hero__content">
            <h1>
              إعادة تعريف الأناقة <br />
              <span>الحياة الحلوة.</span>
            </h1>
            <p>
              اكتشفي الجمال عالي الأداء المصمم للذوق الرفيع. اختبري مزيجاً من الفن التقليدي والابتكار التجميلي الحديث.
            </p>
            <div className="home-hero__cta">
              <Link to="/collection">تسوقي المجموعة</Link>
            </div>
          </div>
        </header>
        {homeErrorMessage ? (
          <p className="home-container text-on-surface-variant font-body-md">{homeErrorMessage}</p>
        ) : null}
        <CategoryCards categories={dynamicCategories} isLoading={isLoading} />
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
        <PromotionBanner />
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
        <BrandsMarquee />
        <BeautyConsultation customerPhone={customerPhone} />
        <HomeFooter customerPhone={customerPhone} />
      </div>
      {wishlistMessage && (
        <div className={`melano-toast${wishlistMessage.includes('تعذر') || wishlistMessage.includes('خطأ') ? ' melano-toast--error' : ''}`} role="alert">
          <span className="material-symbols-outlined melano-toast__icon">
            {wishlistMessage.includes('تعذر') || wishlistMessage.includes('خطأ') ? 'error' : 'check_circle'}
          </span>
          <span className="melano-toast__text">{wishlistMessage}</span>
        </div>
      )}
    </StorefrontLayout>
  )
}

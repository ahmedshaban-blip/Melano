import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { StorefrontNav } from '../../components/layout/StorefrontNav.jsx'
import {
  activeProductRows,
  formatCurrency,
  productImageUrlFallback,
} from '../../services/productService.js'


const heroImage =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuCkmZEE1qwVurJY2QRq0pj_JaHGzjfGA81_Q8rW2JkljDAr4E7-wqun7HaKM1pt-KCdsHf_x0mZNhXmwoBtw31qavJ4ldp1L-7WscpqNmic1xR2mzws7emqBUlVHkj0G3FMx4YbWF6GdktwkhMWZSgiZqML73IMHOKHRqFJIBb4eY1gwu8GOwchVdMok0ixScycEqjeZJn36LpQPsEg_GuHmiyUGpO36rux99f1DKfIhLmFmFIGh3DoyIzHjXrI0x75pIiEcB_XGNE'

const promoImage =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuD_TssFeBgoISHBNbUoZKLyqK3dVuLCd-rCdlBU1Wb8IL9BgDBjlMtK3CO5WDsCEGSLFCYpCpn77e-TMRClQ3LPw0DuwN-7BsMihzWI-hPOzRDZ8J2ad9eyQNs3R6Qhk9pxfF21ksERe-YpbtMhO_iIT4xxKtHfJonC3eUtIfdybKGDT8YAheLpJ27yr3k86dlv8AqXWir3GZc8sMI2INcWaY-HFUOTT111QTw99oa-d3clKJh8Dwj2fSIRxm1tWnjV1bIAdS5mKPY'

const categoryImageMap = {
  'العناية بالبشرة': 'https://lh3.googleusercontent.com/aida-public/AB6AXuA2GqSyhgaCzjm5Un7YR4GqG8EXS_qS-fIR21cT2eUsEJM8TFljmz5uQ5FuNQIdtuPhaVaZB3DUvCTgYt4U5OdCJBsUMvH7KKrXuZJZ24xYwfMG_SRfPUgyroTnm9RotuyomkBJf2uIJt-QSfgmkqkbGvwa_WYeq5j4JWR5w7exov4l0SjdX8eYSlobmushpZI0J4YKLH5sK5LbzGkIBePlHvrKdJMEWDMfgNoaOJtpgHxx9k1zKCvR04ijpYBdkITXGO7aZeop0Lc',
  'المكياج': 'https://lh3.googleusercontent.com/aida-public/AB6AXuBKthDri5u6x72bK5yFG7125XnoSs6zV6V9YA0F7S1LaXapN_MHvl9BX7EL4unjv62D7ZET7DTl1Ocp5LaCiKF79iEUiqpfEgOzTk60oaLs-lcuCjdTaY64txNpYKsVDbuf3CX09EpRIlcZXdJvr4eP9Nv9DJNqaMBk2as5jwDRYD-fzifM0Da6zXmGgy8UbQKU7_T19ReRe_-UPhqT93AaCEorIu3h_zyP7-DW43Thilv4NNoKHSbUZtasJIy2ri3SVgygZRXgwrg',
  'العطور': 'https://lh3.googleusercontent.com/aida-public/AB6AXuAMeLR1_Xxm2x-T8Sn7cektAjI-fNaCCxjE9yce6W_8exjLJ3vU6oEpTb20bLIuEL0szwum0LbpSvKg1ksVVr07t3BK_YTduNvOF9TlB4c0JvQSzxX4uN8vjjgrUxZzHXxWzFzqgHBcwX9W6BJvj0SfIau88OugU4stYbrpDq6GrEzo0OxO5p41ikM6c4qWdYMQaU-IhpU5tYHoykMIcG0HN_hz8EUo2lr_vSjNC0F8W9af3eVAYJeRd5A2LCJgOMDaiOgYsJYl2hU',
  'العناية بالشعر': 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?q=80&w=600&auto=format&fit=crop',
}




const brandNames = [
  'أرماني بيوتي',
  'ديور ميزون',
  'غوتشي بيوتي',
  'فالنتينو',
  'برادا بيوتي',
  'فرزاتشي',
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
          <p style={{ textAlign: 'center', color: 'var(--color-on-surface-variant)', fontFamily: 'var(--font-body)', fontSize: 'var(--font-size-body-md)' }}>لا توجد مجموعات متوفرة حالياً.</p>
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

function ArrivalGrid({ products, isLoading }) {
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
          <p style={{ textAlign: 'center', color: 'var(--color-on-surface-variant)', fontFamily: 'var(--font-body)', fontSize: 'var(--font-size-body-md)' }}>لا توجد منتجات حديثة متوفرة حالياً.</p>
        ) : (
          <div className="home-arrivals-grid">
            {products.map((product) => (
              <article className="home-product" key={product.id}>
                <div className="home-product__media">
                  <img src={product.image} alt={product.title} loading="lazy" />
                  {product.badge ? <span>{product.badge}</span> : null}
                  <button type="button">شراء سريع</button>
                </div>
                <p>{product.brand}</p>
                <h3>{product.title}</h3>
                <strong>{formatCurrency(product.price)}</strong>
              </article>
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
      <img src={promoImage} alt="إطلالة مشرقة بمكياج طبيعي" loading="lazy" />
      <span />
      <div className="home-promo__content">
        <h2>مجموعات العطلات المحدودة</h2>
        <p>أهدي جوهر الجمال الإيطالي. مجموعات حصرية متوفرة لفترة محدودة.</p>
        <Link to="/collection">تسوقي دليل الهدايا</Link>
      </div>
    </section>
  )
}

function SaleGrid({ products, isLoading }) {
  return (
    <section className="home-section">
      <div className="home-container">
        <div className="home-section-heading">
          <h2>عروض الموسم</h2>
          <Link to="/collection">تسوقي كل التخفيضات</Link>
        </div>
        {isLoading ? (
          <p style={{ textAlign: 'center', color: 'var(--color-on-surface-variant)', fontFamily: 'var(--font-body)', fontSize: 'var(--font-size-body-md)' }}>جاري تحميل العروض...</p>
        ) : products.length === 0 ? (
          <p style={{ textAlign: 'center', color: 'var(--color-on-surface-variant)', fontFamily: 'var(--font-body)', fontSize: 'var(--font-size-body-md)' }}>لا توجد عروض متوفرة حالياً.</p>
        ) : (
          <div className="home-sale-grid">
            {products.map((product) => (
              <article className="home-sale-card" key={product.id}>
                <img src={product.image} alt={product.title} loading="lazy" />
                <div>
                  <span>{product.tag}</span>
                  <h3>{product.title}</h3>
                  <p>
                    <strong>{formatCurrency(product.price)}</strong>
                    <del>{formatCurrency(product.oldPrice)}</del>
                  </p>
                  <button type="button">أضيفي للحقيبة +</button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}


function BrandsMarquee() {
  return (
    <section className="home-brands" aria-label="العلامات التجارية">
      <div>
        {[...brandNames, ...brandNames].map((brandName, index) => (
          <span key={`${brandName}-${index}`}>{brandName}</span>
        ))}
      </div>
    </section>
  )
}

function Newsletter() {
  return (
    <section className="home-newsletter">
      <div>
        <h2>انضمي إلى الدائرة الخاصة</h2>
        <p>اشتركي لتصلك عروض حصرية، وصول مبكر للمجموعات الجديدة، وإلهام الجمال من ميلانو.</p>
        <form>
          <input placeholder="عنوان بريدك الإلكتروني" type="email" />
          <button type="submit">انضمي الآن</button>
        </form>
        <small>من خلال الاشتراك، أنت توافقين على سياسة الخصوصية الخاصة بنا.</small>
      </div>
    </section>
  )
}

function HomeFooter() {
  return (
    <footer className="home-footer">
      <div className="home-footer__grid">
        <section>
          <h2>MILANO</h2>
          <p>نرتقي بالجمال من خلال الحرفية الإيطالية والفخامة الحديثة منذ عام 1994.</p>
          <div className="home-socials">
            <a href="https://www.instagram.com/" aria-label="Instagram">◎</a>
            <a href="https://www.facebook.com/" aria-label="Facebook">ف</a>
            <a href="https://www.pinterest.com/" aria-label="Pinterest">ⓟ</a>
          </div>
        </section>
        <section>
          <h3>تسوقي</h3>
          <Link to="/collection">العناية بالبشرة</Link>
          <Link to="/collection">المكياج</Link>
          <Link to="/collection">العطور</Link>
          <Link to="/collection">العناية بالجسم</Link>
        </section>
        <section>
          <h3>المساعدة</h3>
          <Link to="/account">عن ميلانو</Link>
          <Link to="/account">خدمة العملاء</Link>
          <Link to="/checkout/shipping">الشحن والإرجاع</Link>
          <Link to="/account">سياسة الخصوصية</Link>
        </section>
        <section>
          <h3>اتصلي بنا</h3>
          <p>شارع مونتي نابوليوني، 27<br />20121 ميلانو، إيطاليا</p>
          <p>contact@milanocosmetics.com</p>
          <p dir="ltr">+39 02 1234 5678</p>
        </section>
      </div>
      <p className="home-footer__copyright">© 2024 ميلانو لمستحضرات التجميل الفاخرة. جميع الحقوق محفوظة.</p>
    </footer>
  )
}

export default function HomePage() {
  const [products, setProducts] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let isMounted = true

    async function loadProducts() {
      try {
        const activeProducts = await activeProductRows()
        if (isMounted) {
          setProducts(activeProducts)
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'تعذر تحميل المنتجات.')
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

  // Process arrivals (newest 4 products)
  const dynamicArrivals = products.slice(0, 4).map((p) => ({
    id: p.id,
    brand: p.brand,
    title: p.title,
    price: Number(p.price),
    badge: p.tags?.includes('جديد') ? 'جديد' : (p.tags?.[0] || null),
    image: p.image_urls?.[0] || productImageUrlFallback(),
  }))

  // Process sale items (products with original_price > price, max 3)
  const dynamicSaleItems = products
    .filter((p) => p.original_price && Number(p.original_price) > Number(p.price))
    .slice(0, 3)
    .map((p) => ({
      id: p.id,
      tag: p.tags?.[0] || 'عرض خاص',
      title: p.title,
      price: Number(p.price),
      oldPrice: Number(p.original_price),
      image: p.image_urls?.[0] || productImageUrlFallback(),
    }))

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
    <div className="home-page" dir="rtl">
      <StorefrontNav />
      <header className="home-hero">
        <img src={heroImage} alt="خلفية مستحضرات تجميل فاخرة" />
        <span className="home-hero__overlay" />
        <div className="home-container home-hero__content">
          <h1>
            إعادة تعريف الأناقة <br />
            <span>الحياة الحلوة.</span>
          </h1>
          <p>
            اكتشفي الجمال عالي الأداء المصمم للذوق الرفيع. اختبري مزيجاً من الفن الإيطالي التقليدي والابتكار التجميلي الحديث.
          </p>
          <Link to="/collection">تسوقي المجموعة</Link>
        </div>
      </header>
      <CategoryCards categories={dynamicCategories} isLoading={isLoading} />
      <ArrivalGrid products={dynamicArrivals} isLoading={isLoading} />
      <PromotionBanner />
      <SaleGrid products={dynamicSaleItems} isLoading={isLoading} />
      <BrandsMarquee />
      <Newsletter />
      <HomeFooter />
    </div>
  )
}

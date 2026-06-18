import { Link } from 'react-router-dom'
import { StorefrontNav } from '../../components/layout/StorefrontNav.jsx'
import { formatCurrency } from '../../services/productService.js'

const heroImage =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuCkmZEE1qwVurJY2QRq0pj_JaHGzjfGA81_Q8rW2JkljDAr4E7-wqun7HaKM1pt-KCdsHf_x0mZNhXmwoBtw31qavJ4ldp1L-7WscpqNmic1xR2mzws7emqBUlVHkj0G3FMx4YbWF6GdktwkhMWZSgiZqML73IMHOKHRqFJIBb4eY1gwu8GOwchVdMok0ixScycEqjeZJn36LpQPsEg_GuHmiyUGpO36rux99f1DKfIhLmFmFIGh3DoyIzHjXrI0x75pIiEcB_XGNE'

const promoImage =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuD_TssFeBgoISHBNbUoZKLyqK3dVuLCd-rCdlBU1Wb8IL9BgDBjlMtK3CO5WDsCEGSLFCYpCpn77e-TMRClQ3LPw0DuwN-7BsMihzWI-hPOzRDZ8J2ad9eyQNs3R6Qhk9pxfF21ksERe-YpbtMhO_iIT4xxKtHfJonC3eUtIfdybKGDT8YAheLpJ27yr3k86dlv8AqXWir3GZc8sMI2INcWaY-HFUOTT111QTw99oa-d3clKJh8Dwj2fSIRxm1tWnjV1bIAdS5mKPY'

const categories = [
  {
    id: 'skin-care',
    title: 'العناية بالبشرة',
    cta: 'اكتشفي الروتين',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuA2GqSyhgaCzjm5Un7YR4GqG8EXS_qS-fIR21cT2eUsEJM8TFljmz5uQ5FuNQIdtuPhaVaZB3DUvCTgYt4U5OdCJBsUMvH7KKrXuZJZ24xYwfMG_SRfPUgyroTnm9RotuyomkBJf2uIJt-QSfgmkqkbGvwa_WYeq5j4JWR5w7exov4l0SjdX8eYSlobmushpZI0J4YKLH5sK5LbzGkIBePlHvrKdJMEWDMfgNoaOJtpgHxx9k1zKCvR04ijpYBdkITXGO7aZeop0Lc',
  },
  {
    id: 'makeup',
    title: 'المكياج',
    cta: 'اكتشفي الفن',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBKthDri5u6x72bK5yFG7125XnoSs6zV6V9YA0F7S1LaXapN_MHvl9BX7EL4unjv62D7ZET7DTl1Ocp5LaCiKF79iEUiqpfEgOzTk60oaLs-lcuCjdTaY64txNpYKsVDbuf3CX09EpRIlcZXdJvr4eP9Nv9DJNqaMBk2as5jwDRYD-fzifM0Da6zXmGgy8UbQKU7_T19ReRe_-UPhqT93AaCEorIu3h_zyP7-DW43Thilv4NNoKHSbUZtasJIy2ri3SVgygZRXgwrg',
  },
  {
    id: 'fragrance',
    title: 'العطور',
    cta: 'استشعري الأناقة',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuAMeLR1_Xxm2x-T8Sn7cektAjI-fNaCCxjE9yce6W_8exjLJ3vU6oEpTb20bLIuEL0szwum0LbpSvKg1ksVVr07t3BK_YTduNvOF9TlB4c0JvQSzxX4uN8vjjgrUxZzHXxWzFzqgHBcwX9W6BJvj0SfIau88OugU4stYbrpDq6GrEzo0OxO5p41ikM6c4qWdYMQaU-IhpU5tYHoykMIcG0HN_hz8EUo2lr_vSjNC0F8W9af3eVAYJeRd5A2LCJgOMDaiOgYsJYl2hU',
  },
]

const arrivals = [
  {
    id: 'silk-foundation',
    brand: 'ميلانو سكين',
    title: 'كريم أساس سيلك لومينوس',
    price: 78.00,
    badge: 'جديد',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuCeJsQQDN5YL4Oe4sm-VhjMi_vD0KlbYtI8UibSuItYWlBs6rJPlENHsl4_4GBra2MeXZVIVsUoyEP8bUOTVHV-rFDfoZoF9lwi0qhFSGo-_2xveWrWv8sZK_211fgWBcGnkBvW_qQ92E61hTXZE_zcnfFfQWuX6qJXFlV-KhtSYChbMWZzHRM33u939Z44BeA0E9MPcLMi8W4YWgYLO7pbUrqkhNyFPnC5lI6BqZPA9QQU7HXkzIo8YI8WFECnHENPFsezqcwi4IU',
  },
  {
    id: 'velvet-lipstick',
    brand: 'كوزميزي دارتي',
    title: 'أحمر شفاه فيلفيت روج',
    price: 45.00,
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuAOc_eCEAC7Xhm80_pQJZ963gqxyRhJSkjVpa-q-W4QBZfGuVCOAOOBCX6WAibEzOizc1S2CLNQim6hoJdjYbWCoL4jNc0jZo5_XT1HccIDcnQxUgBT8Ga8yLH6r1np9sX1ST6f-GcUIkIw6whqYEWKYfm-xBablmrJqs9_-eNXd5wPYbb3eN_c5ZhZx8WDcA9O4VgEzQ4O-8ZeR740CfDNeL_On76fb-NHz8Lh018fZ_N14xqWHWR8djUmEf5kxQMD45GZWo2y5GQ',
  },
  {
    id: 'vitamin-nectar',
    brand: 'فيتا بورا',
    title: 'نكتار فيتامين سي للإشراق',
    price: 120.00,
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBwgvV3KECIEF5WAh-d0GR1XZfIUuLbH8BIO0niS6c1oH5mGw7BeGdU-qA3_f-yV0tsDn6z4PfNE_OmpOYMzpGbF1WD_NvVWmvGboLLJEdOpzmohlw7OhqtGhOEWv6IxACuErrIRrQHyg6u40eDBAlJQMW5CCNsVtXssECNEk9sRvHjkO9RHqk4nP4NvAWAxWkUvMKoVf1JQLX1955Cg0Zu2gU2uUp7onIzx7-cHqK0wf75TSjMpJ0S087Biqi_joKFdtNjWqHiogw',
  },
  {
    id: 'terracotta-palette',
    brand: 'ميلانو آي',
    title: 'باليت ظلال عيون تيرا كوتا',
    price: 62.00,
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuA5ZLhBXyMnPueuV9eGtTGtXmC4qu1-UFCag8_0wHRUnqy1_eR4q5AGgUioKyADH-1PNzxbwq6PZzRaGThw3lGrA8pHPziwC0GBnR5uSnZyZ5O0J8WGJHWBr7O0uLjW_uC4tXvxm_7GeHfeGUVtY5U07v3eYcniygN2l6iIyn9N0wbjzLkMELTrGiZjcIoUDn9u4XyndfGZ-zeGaomTp_-GBgQ6Gw13igYFA3wsW7j6MWA_Q-LPTSyAd3gSxf8vwc8ozQUnShVeaws',
  },
]

const saleItems = [
  {
    id: 'body-oil',
    tag: 'عرض خاص',
    title: 'زيت راديانس للجسم',
    price: 52.00,
    oldPrice: 65.00,
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBQLWE6yN8F7mIKSvbLMtWW3qsfx76b9KsZeRjVUUtk7qmSKBP_VLOB6aUZXn3aD77gqEZuYLEr3yxGYXNmMMfFGFSb2r24iV0ifYiYDmiIPZG_44OXd37uRpWCsHZrXy52lrZNQwJy27NBGmyUhEmPfUaDKXXxIJHAvGUCIfhA6v5oqfxEBQAopoRtzWLBP_C7Ygq1d3TpyguX-KBaHOUs708k-C89yXnwLAylLoFMWP0J-3hQDuowpX-ouhKRkBSZMyWCf8N_yoI',
  },
  {
    id: 'hand-cream',
    tag: 'محدود',
    title: 'بلسم سيلك لليدين',
    price: 28.00,
    oldPrice: 35.00,
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuAMKCcTHhEsL14AFBDP3FJnZLHeMO7qLZhE2ebQPgXIQHf6CHBqUfZFRsbzduc6KmzZQA9f3rOdTm1TmmUwmBg_C2LnO55LY5xoRcM0enfTB5bAExo0YTzQIon3u3vfkxw1yocybL_UgGc6Y6vH9UdwlIO6c1dbUaYFu1AnjwnXw4RNtcDPacYB3O-mAZ66fqdgnqUBJjMqPCh0ELSYu1vSyduk-4CCKg6kMVZAdxUrM_-Vgl7IN05kd2phM5eUQtdHrGUUCpecKpQ',
  },
  {
    id: 'amber-candle',
    tag: 'تخفيضات العطور',
    title: 'شمعة أمبرا المعطرة',
    price: 40.00,
    oldPrice: 58.00,
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuAN_2W0brMt9WNnx-gR4dM1KC-ru3WZrnqpaon0h3H8KEnKKehmn3MKac4K7bwnlit3xy3jANkfpbYymU7jVFf5yCQU-yxWeQpnpBGf1xGb4PL2TyQGiGnfNYTKfr95n-pINbhrHLXyCV6zyKJrp2_WK3RBpJPBuGAAfBhLGbfsd6GCB3mRwqDf5ajUEZ4-DNBAJRtyl9VlniK5x9z7m05ogdopiPA9q8xVZ3XwuGUlahmb0dQhGaQQfilp-3IB-MBCzKsKsi2tGDc',
  },
]

const brandNames = [
  'أرماني بيوتي',
  'ديور ميزون',
  'غوتشي بيوتي',
  'فالنتينو',
  'برادا بيوتي',
  'فرزاتشي',
]

function CategoryCards() {
  return (
    <section className="home-section">
      <div className="home-container">
        <div className="home-section-heading">
          <h2>مجموعات مختارة</h2>
          <Link to="/collection">عرض الكل ←</Link>
        </div>
        <div className="home-category-grid">
          {categories.map((category) => (
            <Link className="home-category-card" key={category.id} to="/collection">
              <img src={category.image} alt={category.title} loading="lazy" />
              <span className="home-card-shade" />
              <div>
                <h3>{category.title}</h3>
                <p>{category.cta}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

function ArrivalGrid() {
  return (
    <section className="home-section home-section--muted">
      <div className="home-container">
        <header className="home-centered-heading">
          <p>أحدث الابتكارات</p>
          <h2>وصل حديثاً</h2>
        </header>
        <div className="home-arrivals-grid">
          {arrivals.map((product) => (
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

function SaleGrid() {
  return (
    <section className="home-section">
      <div className="home-container">
        <div className="home-section-heading">
          <h2>عروض الموسم</h2>
          <Link to="/collection">تسوقي كل التخفيضات</Link>
        </div>
        <div className="home-sale-grid">
          {saleItems.map((product) => (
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
      <CategoryCards />
      <ArrivalGrid />
      <PromotionBanner />
      <SaleGrid />
      <BrandsMarquee />
      <Newsletter />
      <HomeFooter />
    </div>
  )
}

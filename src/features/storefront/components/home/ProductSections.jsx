import { Link } from 'react-router-dom'
import { ProductCard } from '../../../catalog/index.js'
import { RevealGrid, ScrollReveal } from './homeMotion.jsx'
import { SALE_CARD_HOVER } from './homeMotionConstants.js'

/* Every card in the two home grids loads eagerly; the first two at high
 * priority, the rest at low.
 *
 * Measured with perf-lab/arrivals-sale-jank.mjs on a cold cache: entering these
 * grids with the photos still on the network cost 17 frames >33ms and 28 fps,
 * against 1 frame and 56 fps once the same photos were already fetched — the
 * single source of the homepage's remaining dropped frames. The photos come
 * from slow third-party hosts (gaiimnistanbul.com 819ms, medimixegypt.com
 * 433ms), so `loading="lazy"` — which only starts the download as the card
 * nears the viewport — parked that wait inside the reveal.
 *
 * Each grid renders at most 4 cards (HomePage slices to 4), so all of them load
 * eagerly: the first two at high priority (they are on screen the moment the
 * grid settles), the rest at low so the hero image's LCP is not made to compete
 * with them. HomePage also warms the same URLs as soon as the rows arrive, so
 * the bytes are usually already in flight before the sections even mount. */
const PRIORITY_CARD_COUNT = 2

export function ArrivalGrid({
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
        <ScrollReveal className="home-centered-heading" direction="right">
          <p>أحدث الابتكارات</p>
          <h2>وصل حديثاً</h2>
        </ScrollReveal>
        {isLoading ? (
          <p style={{ textAlign: 'center', color: 'var(--color-on-surface-variant)', fontFamily: 'var(--font-body)', fontSize: 'var(--font-size-body-md)' }}>جاري تحميل المنتجات...</p>
        ) : products.length === 0 ? (
          <div style={{
            display: 'grid',
            placeItems: 'center',
            textAlign: 'center',
            padding: 'var(--space-10) var(--space-6)',
            background: 'var(--color-surface-container-low)',
            border: '1px dashed var(--accent-soft-border)',
            borderRadius: 'var(--radius-lg)',
            gap: 'var(--space-3)',
            marginBlock: 'var(--space-4)',
          }}>
            <div style={{
              width: '4.5rem',
              height: '4.5rem',
              borderRadius: '50%',
              background: 'var(--accent-soft-gradient)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '1px dashed var(--accent-soft-border)',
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
          <RevealGrid className="home-arrivals-grid" direction="right">
            {products.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                priority={index < PRIORITY_CARD_COUNT}
                eager={index >= PRIORITY_CARD_COUNT}
                isWishlisted={wishlistProductIdSet.has(product.id)}
                isWishlistDisabled={isLoadingSession}
                isInCart={cartProductIdSet.has(product.id)}
                isAddingToCart={addingProductId === product.id}
                onQuickBuyClick={onQuickBuyClick}
                onWishlistClick={onWishlistClick}
                onAddToCartClick={onAddToCartClick}
              />
            ))}
          </RevealGrid>
        )}
      </div>
    </section>
  )
}

export function SaleGrid({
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
        <ScrollReveal className="home-section-heading" direction="left">
          <h2>عروض الموسم</h2>
          <Link to="/offers">تسوقي كل التخفيضات</Link>
        </ScrollReveal>
        {isLoading ? (
          <p style={{ textAlign: 'center', color: 'var(--color-on-surface-variant)', fontFamily: 'var(--font-body)', fontSize: 'var(--font-size-body-md)' }}>جاري تحميل العروض...</p>
        ) : products.length === 0 ? (
          <div style={{
            display: 'grid',
            placeItems: 'center',
            textAlign: 'center',
            padding: 'var(--space-10) var(--space-6)',
            background: 'linear-gradient(135deg, var(--color-surface-container-low) 0%, var(--color-surface-container) 100%)',
            border: '1px solid var(--accent-soft-border)',
            borderRadius: 'var(--radius-lg)',
            gap: 'var(--space-3)',
            marginBlock: 'var(--space-4)',
          }}>
            <div style={{
              width: '4.5rem',
              height: '4.5rem',
              borderRadius: '50%',
              background: 'var(--accent-soft-gradient)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '1px solid var(--accent-soft-border)',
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
          <RevealGrid className="home-sale-grid" direction="left" hoverEffect={SALE_CARD_HOVER}>
            {products.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                priority={index < PRIORITY_CARD_COUNT}
                eager={index >= PRIORITY_CARD_COUNT}
                isWishlisted={wishlistProductIdSet.has(product.id)}
                isWishlistDisabled={isLoadingSession}
                isInCart={cartProductIdSet.has(product.id)}
                isAddingToCart={addingProductId === product.id}
                onQuickBuyClick={onQuickBuyClick}
                onWishlistClick={onWishlistClick}
                onAddToCartClick={onAddToCartClick}
              />
            ))}
          </RevealGrid>
        )}
      </div>
    </section>
  )
}

import { Link } from 'react-router-dom'
import { ProductCard } from '../../../catalog/index.js'
import { RevealGrid, ScrollReveal } from './homeMotion.jsx'
import { SALE_CARD_HOVER } from './homeMotionConstants.js'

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
          <RevealGrid className="home-arrivals-grid" direction="right">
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
          <RevealGrid className="home-sale-grid" direction="left" hoverEffect={SALE_CARD_HOVER}>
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
          </RevealGrid>
        )}
      </div>
    </section>
  )
}

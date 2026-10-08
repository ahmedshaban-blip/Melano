import { Link } from 'react-router-dom'
import { RevealGrid, ScrollReveal } from './homeMotion.jsx'
import { CATEGORY_CARD_HOVER } from './homeMotionConstants.js'

export function CategoryCards({ categories, isLoading }) {
  return (
    <section className="home-section">
      <div className="home-container">
        <ScrollReveal className="home-section-heading" direction="right">
          <h2>مجموعات مختارة</h2>
          <Link to="/collection">عرض الكل ←</Link>
        </ScrollReveal>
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
          <RevealGrid
            className="home-category-grid"
            itemClassName="home-category-card-wrap"
            direction={(index) => (index % 2 === 0 ? 'right' : 'left')}
            hoverEffect={CATEGORY_CARD_HOVER}
          >
            {categories.map((category) => (
              <Link key={category.id} className="home-category-card" to={`/collection?category=${encodeURIComponent(category.title)}`}>
                <picture>
                  <source srcSet={`/images/home-categories/${category.image}.avif`} type="image/avif" />
                  <source srcSet={`/images/home-categories/${category.image}.webp`} type="image/webp" />
                  <img src={`/images/home-categories/${category.image}.jpg`} alt={category.title} width="700" height="700" loading="lazy" decoding="async" />
                </picture>
                <span className="home-card-shade" />
                <div>
                  <h3>{category.title}</h3>
                  <p>{category.cta}</p>
                </div>
              </Link>
            ))}
          </RevealGrid>
        )}
      </div>
    </section>
  )
}

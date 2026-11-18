import { Link } from 'react-router-dom'
import { RevealGrid, ScrollReveal } from './homeMotion.jsx'
import { CATEGORY_CARD_HOVER } from './homeMotionConstants.js'
import { EmptyCategoriesState } from './EmptyCategoriesState.jsx'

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
          <EmptyCategoriesState />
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

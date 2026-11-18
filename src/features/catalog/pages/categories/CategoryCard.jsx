import { Link } from 'react-router-dom'

export function CategoryCard({ category }) {
    return (
        <article className={`categories-card ${category.size}`}>
            <div className={`categories-card__media ${category.ratio}`}>
                <img src={category.imageUrl} alt={category.imageAlt} loading="lazy" decoding="async" />
            </div>
            <div className="categories-card__overlay">
                <h2>{category.title}</h2>
                <Link to={`/collection?category=${encodeURIComponent(category.dbValue)}`}>
                    <span>تسوق الآن</span>
                    <span aria-hidden="true">←</span>
                </Link>
            </div>
        </article>
    )
}

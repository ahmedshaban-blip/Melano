import { Link } from 'react-router-dom'

export function BrandArticle({ brand }) {
    return (
        <article className={`brand-story ${brand.reversed ? 'brand-story--reversed' : ''}`}>
            <div className="brand-story__image-frame">
                <img src={brand.imageUrl} alt={brand.imageAlt} loading="eager" decoding="sync" />
            </div>
            <div className="brand-story__copy">
                <span>{brand.collection}</span>
                <h2>{brand.name}</h2>
                <p>{brand.description}</p>
                <Link to="/collection" className="brand-story__link">
                    عرض المجموعة
                    <span aria-hidden="true">←</span>
                </Link>
            </div>
        </article>
    )
}

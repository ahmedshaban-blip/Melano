import { Link } from 'react-router-dom'

export function CategoriesFeature() {
    return (
        <section className="categories-feature">
            <p>إصدارات محدودة</p>
            <h2>اكتشفي التشكيلة الجديدة</h2>
            <span>مجموعة حصرية من ميلانو، تجمع بين الأناقة الكلاسيكية والحماية المتطورة.</span>
            <Link to="/collection">استكشاف التشكيلة</Link>
        </section>
    )
}

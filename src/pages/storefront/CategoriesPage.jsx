import { Link } from 'react-router-dom'
import { StorefrontLayout } from '../../components/layout/StorefrontLayout.jsx'
import { useSeo } from '../../hooks/useSeo.js'

const categories = [
    {
        id: 'skincare',
        title: 'العناية بالبشرة',
        dbValue: 'العناية بالبشرة',
        imageUrl: '/images/categories/skincare.png',
        imageAlt: 'زجاجات عناية بالبشرة فاخرة على سطح رخامي بإضاءة ذهبية ناعمة',
        size: 'categories-card--wide',
        ratio: 'categories-card__media--wide',
    },
    {
        id: 'makeup',
        title: 'المكياج',
        dbValue: 'مكياج',
        imageUrl: '/images/categories/makeup.png',
        imageAlt: 'منتجات مكياج فاخرة بعلب ذهبية على قماش ناعم بلون نيود',
        size: 'categories-card--tall',
        ratio: 'categories-card__media--tall',
    },
    {
        id: 'fragrance',
        title: 'العطور',
        dbValue: 'عطور',
        imageUrl: '/images/categories/fragrance.png',
        imageAlt: 'زجاجة عطر كريستالية مع بتلات زهور ولمسات ذهبية ناعمة',
        size: 'categories-card--half',
        ratio: 'categories-card__media--square',
    },
    {
        id: 'haircare',
        title: 'العناية بالشعر',
        dbValue: 'العناية بالشعر',
        imageUrl: '/images/categories/haircare.jpg',
        imageAlt: 'زيوت وعلاجات شعر فاخرة في زجاجات أنيقة على قماش ناعم',
        size: 'categories-card--half',
        ratio: 'categories-card__media--square',
    },
    {
        id: 'baby',
        title: 'مستلزمات الأطفال',
        dbValue: 'مستلزمات الأطفال',
        imageUrl: '/images/categories/baby.jpg',
        imageAlt: 'مستحضرات عناية طبيعية ولطيفة للأطفال الرضع حديثي الولادة',
        size: 'categories-card--half',
        ratio: 'categories-card__media--square',
    },
    {
        id: 'accessories',
        title: 'الإكسسوارات',
        dbValue: 'إكسسوارات',
        imageUrl: '/images/categories/accessories.jpg',
        imageAlt: 'فرش مكياج ذهبية فاخرة وأدوات تجميلية متكاملة',
        size: 'categories-card--half',
        ratio: 'categories-card__media--square',
    },
]

function CategoryCard({ category }) {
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

function CategoriesFeature() {
    return (
        <section className="categories-feature">
            <p>إصدارات محدودة</p>
            <h2>اكتشفي التشكيلة الجديدة</h2>
            <span>مجموعة حصرية من ميلانو، تجمع بين الأناقة الكلاسيكية والحماية المتطورة.</span>
            <Link to="/collection">استكشاف التشكيلة</Link>
        </section>
    )
}

export default function CategoriesPage() {
    useSeo({
        title: 'تصفح الفئات والمجموعات',
        description: 'اكتشفي فئات متجر ميلانو المتنوعة من مكياج، وعطور، وعناية بالبشرة والشعر والجسم لتجربة تسوق متكاملة.',
        canonicalUrl: 'https://melano.store/categories',
    })
    return (
        <StorefrontLayout>
            <main className="categories-page app-container">
                <header className="categories-hero">
                    <h1>استكشفي عالم ميلانو</h1>
                    <p>مجموعة مختارة بعناية من أفضل مستحضرات التجميل والعناية، صممت لتمنحكِ تجربة جمال إيطالية فاخرة لا مثيل لها.</p>
                </header>
                <div className="categories-grid">
                    {categories.map((category) => (
                        <CategoryCard category={category} key={category.id} />
                    ))}
                </div>
                <CategoriesFeature />
            </main>
        </StorefrontLayout>
    )
}

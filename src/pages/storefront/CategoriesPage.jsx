import { Link } from 'react-router-dom'
import { StorefrontLayout } from '../../components/layout/StorefrontLayout.jsx'
import { useSeo } from '../../hooks/useSeo.js'

const categories = [
    {
        id: 'skincare',
        title: 'العناية بالبشرة',
        dbValue: 'العناية بالبشرة',
        imageUrl:
            'https://lh3.googleusercontent.com/aida-public/AB6AXuADmqENhLxY9y0Ybi_2NEbswLvQDRDFziIm4QWUH1N-NczssOtSoZ6dfswx4EtU0ijESozjn0HMa3ZjEHIFV46Vl5-9K75YGpzED0EsMecCJ8WjOJcFw9QIFYEQ0j5qorMojIjm72E99lryZUDG4mzTeUskp4AKxD3A4F4A5kY9d5n9Tvd2xhFuunXfnAr6o8pBOKak3lMqaxi45Bc2zl20WFHdBvcYDVAYaOrbQUzgAC8ONEf-J4qnnz4OKKTdUyApGytffFfNj8I',
        imageAlt: 'زجاجات عناية بالبشرة فاخرة على سطح رخامي بإضاءة ذهبية ناعمة',
        size: 'categories-card--wide',
        ratio: 'categories-card__media--wide',
    },
    {
        id: 'makeup',
        title: 'المكياج',
        dbValue: 'مكياج',
        imageUrl:
            'https://lh3.googleusercontent.com/aida-public/AB6AXuBjRE2abNGkURWejcNUB1JWvenF0d31Ff1W7o9KEy07kEGPZ4gpOiJ3OjrhWtxkALsqd2gPX09DhtsRGh4MKI8qskJChNVKGVObpBTYN6UllVY81jJ7lOSVB1uMnIgnlWhDV-Xg0b6ldA2eatbLbqd8tN53e9NZ15mjZgy6Lg2ewB3rNdHz6VKyPYxHZwGsLcC1m0o8RSWSmE01Nm7j3BAYQ5ZRTBgreYejQtpB5sr-LuS7vFqO542aKpmg3vSkKDd81lo6e8xMh2M',
        imageAlt: 'منتجات مكياج فاخرة بعلب ذهبية على قماش ناعم بلون نيود',
        size: 'categories-card--tall',
        ratio: 'categories-card__media--tall',
    },
    {
        id: 'fragrance',
        title: 'العطور',
        dbValue: 'عطور',
        imageUrl:
            'https://lh3.googleusercontent.com/aida-public/AB6AXuDua4iV3DfaSHaBIXp4Ei6i2wXUhutt3OFQyam47Ty_ybAck_kUgyspl7c2mcf2QWk2TXgspxjzqRFf175xyHFVMpZhd5o9GtO52nO7niq098b2rCB6HRaW-85HeTTeUoPz4biDoXrwThZw9rC-Q8bHJaLMkRLIfvIC9dC51yJghmArx4hemsFkqVCS8x5OV9ZZbq3IV8S15d3KqWD0zxroqfVmu5d8-rC7EPrjZ41Q-_4Usb67PdqjuRDKJJAmVIyMrDJDVIWfEWo',
        imageAlt: 'زجاجة عطر كريستالية مع بتلات زهور ولمسات ذهبية ناعمة',
        size: 'categories-card--half',
        ratio: 'categories-card__media--square',
    },
    {
        id: 'haircare',
        title: 'العناية بالشعر',
        dbValue: 'العناية بالشعر',
        imageUrl:
            'https://images.unsplash.com/photo-1535585209827-a15fcdbc4c2d?q=80&w=600&auto=format&fit=crop',
        imageAlt: 'زيوت وعلاجات شعر فاخرة في زجاجات أنيقة على قماش ناعم',
        size: 'categories-card--half',
        ratio: 'categories-card__media--square',
    },
    {
        id: 'baby',
        title: 'مستلزمات الأطفال',
        dbValue: 'مستلزمات الأطفال',
        imageUrl:
            'https://images.unsplash.com/photo-1617897903246-719242758050?q=80&w=600&auto=format&fit=crop',
        imageAlt: 'مستحضرات عناية طبيعية ولطيفة للأطفال الرضع حديثي الولادة',
        size: 'categories-card--half',
        ratio: 'categories-card__media--square',
    },
    {
        id: 'accessories',
        title: 'الإكسسوارات',
        dbValue: 'إكسسوارات',
        imageUrl:
            'https://images.unsplash.com/photo-1596462502278-27bfdc403348?q=80&w=600&auto=format&fit=crop',
        imageAlt: 'فرش مكياج ذهبية فاخرة وأدوات تجميلية متكاملة',
        size: 'categories-card--half',
        ratio: 'categories-card__media--square',
    },
]

function CategoryCard({ category }) {
    return (
        <article className={`categories-card ${category.size}`}>
            <div className={`categories-card__media ${category.ratio}`}>
                <img src={category.imageUrl} alt={category.imageAlt} loading="lazy" />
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

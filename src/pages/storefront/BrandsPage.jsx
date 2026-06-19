import { Link } from 'react-router-dom'
import { StorefrontLayout } from '../../components/layout/StorefrontLayout.jsx'

const brands = [
    {
        id: 'sheglam',
        collection: 'Trendy Makeup',
        name: 'شيجلام',
        description:
            'شيجلام يقدم مكياجاً عصرياً بألوان جريئة وتركيبات سهلة الاستخدام، مناسب للإطلالات اليومية واللمسات السريعة التي تمنحك مظهراً متجدداً بدون تعقيد.',
        imageUrl:
            'https://images.unsplash.com/photo-1596462502278-27bfdc403348?q=80&w=1200&auto=format&fit=crop',
        imageAlt: 'فرش ومنتجات مكياج عصرية بألوان ناعمة تناسب شيجلام',
    },
    {
        id: 'victorias-secret',
        collection: 'Body Mist & Fragrance',
        name: 'فيكتوريا سيكريت',
        description:
            'فيكتوريا سيكريت تضيف لمسة أنثوية مميزة من عطور الجسم والسبلاشات الناعمة، بروائح جذابة تناسب الاستخدام اليومي والمناسبات الخفيفة.',
        imageUrl:
            'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?q=80&w=1200&auto=format&fit=crop',
        imageAlt: 'زجاجات عطر وردية وأنثوية تناسب فيكتوريا سيكريت',
        reversed: true,
    },
    {
        id: 'bath-and-body',
        collection: 'Body Care',
        name: 'باث اند بودي',
        description:
            'باث اند بودي يقدم عناية يومية للجسم بروائح منعشة وقوام لطيف، من اللوشن إلى مستحضرات الترطيب التي تجعل روتين العناية أكثر دفئاً وراحة.',
        imageUrl:
            'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?q=80&w=1200&auto=format&fit=crop',
        imageAlt: 'منتجات عناية بالجسم وكريمات ترطيب على سطح هادئ تناسب باث اند بودي',
    },
    {
        id: 'loreal',
        collection: 'Beauty Essentials',
        name: 'لوريال',
        description:
            'لوريال تجمع بين العناية والمكياج وحلول الجمال العملية، لتمنحك منتجات موثوقة تناسب الروتين اليومي وتدعم مظهراً صحياً ومتوازناً.',
        imageUrl:
            'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?q=80&w=1200&auto=format&fit=crop',
        imageAlt: 'مستحضرات عناية وتجميل أنيقة على خلفية ناعمة تناسب لوريال',
        reversed: true,
    },
]

function BrandArticle({ brand }) {
    return (
        <article className={`brand-story ${brand.reversed ? 'brand-story--reversed' : ''}`}>
            <div className="brand-story__image-frame">
                <img src={brand.imageUrl} alt={brand.imageAlt} loading="lazy" />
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

function BrandsInvitation() {
    return (
        <section className="brands-invitation">
            <div>
                <h2>انضمي إلى عالمنا الخاص</h2>
                <p>كوني أول من يكتشف المجموعات الحصرية والعروض المخصصة لأعضاء ميلانو.</p>
                <form>
                    <input type="email" placeholder="بريدك الإلكتروني" aria-label="بريدك الإلكتروني" />
                    <button type="submit">اشتركي الآن</button>
                </form>
            </div>
        </section>
    )
}

export default function BrandsPage() {
    return (
        <StorefrontLayout>
            <main className="brands-page">
                <section className="brands-hero">
                    <img
                        src="https://lh3.googleusercontent.com/aida-public/AB6AXuCnZ2ZLYeMLaUjJxKxVRdQrKrtZBXSThScu_seT4LNp-cDWDAjaK_-vhiGbiLdla-jgIcOt5TI3ZSsO7LcFv-SYqgDPVMH6Q2EuMUCKQY5--LEjChSIBkUMPqOae5UtPdwWrsffp3RCL9txQgiflKsBJRQvEG7W7aQTXhTHY3WZxIEBcAhSnYkTU224riwGtNsnoNGrs-n7OwhXybo3gk1716pdiN56f4q63lJ-py8CyYE9DoOcTbnp9hlFl4j_vbsFXW5xxZOI9pc"
                        alt="ملمس مستحضرات تجميل فاخرة بدرجات بيج وذهبي"
                    />
                    <div className="brands-hero__content">
                        <h1>العلامات التجارية المختارة</h1>
                        <p>تشكيلة منتقاة من براندات الجمال والعناية الأكثر طلباً، من المكياج العصري إلى العطور والعناية اليومية بالجسم.</p>
                    </div>
                </section>
                <section className="brands-list app-container">
                    {brands.map((brand) => (
                        <BrandArticle brand={brand} key={brand.id} />
                    ))}
                </section>
                <BrandsInvitation />
            </main>
        </StorefrontLayout>
    )
}

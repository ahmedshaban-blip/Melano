import { Link } from 'react-router-dom'
import { StorefrontLayout } from '../../components/layout/StorefrontLayout.jsx'

const brands = [
    {
        id: 'milano-atelier',
        collection: 'Heritage Collection',
        name: 'ميلانو أتيلييه',
        description:
            'جوهر الأناقة الميلانية في عبوات فاخرة. ميلانو أتيلييه يجمع بين أسرار الجمال التقليدية وأحدث الابتكارات في عالم العناية بالبشرة، ليقدم تجربة استثنائية لكل امرأة تبحث عن الكمال.',
        imageUrl:
            'https://lh3.googleusercontent.com/aida-public/AB6AXuAEsfNv5kYBOphc8fyQ510vaC5_RNfHqwoxFbRFfDY1kB1uxyLrK2slVnisofvuQhZ-No_r7EcQWSEA96BjHrRNOXANOnbrlrUIiSLMXVdWKVfGdL33a_34DWLBiq89-r8f9lnAP8bFzKlvhLaExmw30fDaMlPUG6jkCaXmvE7EqwYIKTV1uWglMLu2P2D6_XzVK8NbkE8c2KmJX8dBwwqerbTpK8QMIGlaRDWZ9oOkxO_HJ-XScSV33N0q87U0NXaWBYRTLG0lm8I',
        imageAlt: 'عارضة ببشرة مضيئة في مساحة معمارية راقية تمثل ميلانو أتيلييه',
    },
    {
        id: 'tuscany-glow',
        collection: 'Natural Radiance',
        name: 'توسكاني جلو',
        description:
            'مستوحى من شمس توسكانا الذهبية وحقولها الغناء. توسكاني جلو يقدم تركيبات غنية بالزيوت الطبيعية والمستخلصات النباتية التي تمنح بشرتك إشراقاً طبيعياً يدوم طويلاً، بملمس حريري لا يقاوم.',
        imageUrl:
            'https://lh3.googleusercontent.com/aida-public/AB6AXuDtwJ1vInKiH6Ds38urYJs2Mo6WgXaYfooYfmT5xIHs_Rr4_Oo_m0tJLwizHsaqiF7wPU5VsYsiuUDUFTkZLermDYj0YXGXVvomJIvviPo1Dq-h6xoTUnYIe2Fb-MyLBeSow7BnTfCuXzY1DsLRNWrdp891LR3hdYWGa7AyRb4A_k48VflQfroGGmfpusFY9nLKra6Pw0C0DE4k_Efa5O3rStNaOjnFpVtvBsJ4IwLmpksNo2EuBS-beqfN4uY8NrBL92zG_0XTGv4',
        imageAlt: 'زجاجات زيت ذهبية من توسكاني جلو على سطح رخامي بإضاءة دافئة',
        reversed: true,
    },
    {
        id: 'venice-velvet',
        collection: 'Venetian Mystery',
        name: 'فينيس فيلفيت',
        description:
            'سحر مدينة القنوات في لوحة ألوان مخملية. فينيس فيلفيت هو مرادف للجرأة والرقي، حيث يقدم مجموعة مكياج احترافية بألوان عميقة وثبات فائق، مصممة للمرأة التي تعشق التفرد والتميز في كل مناسبة.',
        imageUrl:
            'https://lh3.googleusercontent.com/aida-public/AB6AXuB0Bfk5lxtG73-CI8WGSx71QwotDXMHASvFkJandzs-LytA-3QYw1kNfCr_x3c2KlScvQC3gAlCaNSubqyWOGp7VaOprK7hhvrfjTljys0SLXq3i13_a_zv_V23JIYWzAbMv34iYPH2UW4XtuTPpx_5E_UAdh6Rq5qnAyHqdtiAQsvN_xK1AwTIrJ6eeXZCIhNOQeQpBk77WKTBTKp4doF04E00XL5wxAvuFtZ3ygWimajWJmKGbE7M4Ny-czjBQjkzw837lGwbAnc',
        imageAlt: 'أحمر شفاه ومكونات مكياج مخملية بدرجات عميقة تمثل فينيس فيلفيت',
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
                        <h1>العلامات التجارية الفاخرة</h1>
                        <p>نخبة مختارة من أرقى دور الجمال الإيطالية، حيث يلتقي التراث الفني مع التكنولوجيا المتطورة.</p>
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

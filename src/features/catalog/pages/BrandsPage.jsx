import { useSeo } from '../../../shared/hooks/useSeo.js'
import { SITE_URL } from '../../../shared/constants/site.js'
import { brands } from './brands/brandsData.js'
import { BrandArticle } from './brands/BrandArticle.jsx'
import { BrandMatcherQuiz } from './brands/BrandMatcherQuiz.jsx'

export default function BrandsPage() {
    useSeo({
        title: 'العلامات التجارية الفاخرة',
        description: 'تسوقي منتجات التجميل والعناية من أشهر الماركات العالمية والمحلية الفاخرة المتوفرة في متجر ميلانو.',
        canonicalUrl: `${SITE_URL}/brands`,
    })
    return (
        <>
            <main className="brands-page">
                <section className="brands-hero">
                    <img
                        src="/images/brands/brands-hero.png"
                        alt="ملمس مستحضرات تجميل فاخرة بدرجات بيج وذهبي"
                        loading="eager"
                        fetchPriority="high"
                        decoding="async"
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
                <BrandMatcherQuiz />
            </main>
        </>
    )
}

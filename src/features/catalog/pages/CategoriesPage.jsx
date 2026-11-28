import { useSeo } from '../../../shared/hooks/useSeo.js'
import { SITE_URL } from '../../../shared/constants/site.js'
import { categories } from './categories/categoriesData.js'
import { CategoryCard } from './categories/CategoryCard.jsx'
import { CategoriesFeature } from './categories/CategoriesFeature.jsx'

export default function CategoriesPage() {
    useSeo({
        title: 'تصفح الفئات والمجموعات',
        description: 'اكتشفي فئات متجر ميلانو المتنوعة من مكياج، وعطور، وعناية بالبشرة والشعر والجسم لتجربة تسوق متكاملة.',
        canonicalUrl: `${SITE_URL}/categories`,
    })
    return (
        <>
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
        </>
    )
}

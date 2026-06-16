import { SectionHeader } from '../../components/common/SectionHeader.jsx'
import { StorefrontLayout } from '../../components/layout/StorefrontLayout.jsx'
import { ProductCard } from '../../components/product/ProductCard.jsx'
import { products } from '../../data/products.js'

export default function CollectionPage() {
  return (
    <StorefrontLayout>
      <section className="app-container page-section">
        <SectionHeader
          eyebrow="المجموعة"
          title="منتجات مختارة بعناية"
          description="صفحة جاهزة لمرحلة تصميم قائمة المنتجات والفلاتر."
        />
        <div className="product-grid">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </StorefrontLayout>
  )
}

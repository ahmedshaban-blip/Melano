import { EmptyState } from '../../components/common/EmptyState.jsx'
import { SectionHeader } from '../../components/common/SectionHeader.jsx'
import { StorefrontLayout } from '../../components/layout/StorefrontLayout.jsx'
import { ProductCard } from '../../components/product/ProductCard.jsx'
import { wishlistItems } from '../../data/orders.js'

export default function WishlistPage() {
  return (
    <StorefrontLayout>
      <section className="app-container page-section">
        <SectionHeader eyebrow="المفضلة" title="قائمة رغباتك" description="اختيارات محفوظة للعودة إليها لاحقاً." />
        {wishlistItems.length > 0 ? (
          <div className="product-grid">
            {wishlistItems.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <EmptyState title="لا توجد منتجات" description="أضيفي منتجاتك المفضلة من صفحة المجموعة." />
        )}
      </section>
    </StorefrontLayout>
  )
}

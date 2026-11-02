import { Link, useNavigate } from 'react-router-dom'
import { productImageUrlFallback } from '../../../catalog/index.js'
import { OptimizedImage } from '../../../../shared/ui/OptimizedImage.jsx'

export function AdminSpotlightProducts({
  spotlightProducts,
  dashboardError,
  onOpenRestockModal,
}) {
  const navigate = useNavigate()

  return (
    <section className="inventory-spotlight-section">
      <div className="spotlight-header">
        <h4>تسليط الضوء على المخزون</h4>
        <Link to="/admin/inventory" className="spotlight-link">
          إدارة المجموعة
        </Link>
      </div>
      <div className="spotlight-cards-grid">
        {!dashboardError && spotlightProducts.length === 0 ? (
          <p className="text-on-surface-variant font-body-md">لا توجد منتجات نشطة لعرضها حالياً.</p>
        ) : null}
        {spotlightProducts.map((prod) => (
          <article className="luxury-product-spotlight-card" key={prod.id}>
            <div className="image-container">
              <OptimizedImage
                src={prod.imageUrl || productImageUrlFallback()}
                alt={prod.title}
                width="400"
                height="500"
                widths={[240, 400, 600]}
                sizes="(max-width: 767px) 80vw, (max-width: 1199px) 40vw, 260px"
              />
              <span className={`spotlight-stock-badge ${prod.statusClass}`}>{prod.status}</span>
            </div>
            <div className="card-body">
              <h5>{prod.title}</h5>
              <p className="product-price">{prod.price}</p>
              <div className="product-actions">
                <button className="btn-edit" onClick={() => navigate(`/admin/inventory/${prod.id}/edit`)}>
                  تعديل المنتج
                </button>
                <button className="btn-restock" onClick={() => onOpenRestockModal(prod)}>
                  {prod.actionText}
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

import { AdminLayout } from '../../components/layout/AdminLayout.jsx'
import { inventoryProducts } from '../../data/adminMetrics.js'

export default function InventoryPage() {
  return (
    <AdminLayout title="إدارة المخزون">
      <section className="stack-list">
        {inventoryProducts.map((product) => (
          <article className="surface-card inventory-line" key={product.id}>
            <h2>{product.title}</h2>
            <p>{product.status}</p>
            <strong>{product.stock}</strong>
          </article>
        ))}
      </section>
    </AdminLayout>
  )
}

import { SectionHeader } from '../../components/common/SectionHeader.jsx'
import { StorefrontLayout } from '../../components/layout/StorefrontLayout.jsx'
import { recentOrders } from '../../data/orders.js'
import { customerProfile } from '../../data/user.js'

export default function AccountPage() {
  return (
    <StorefrontLayout>
      <section className="app-container page-section account-grid">
        <SectionHeader eyebrow={customerProfile.tier} title={customerProfile.name} description={customerProfile.email} />
        <div className="stack-list">
          {recentOrders.map((order) => (
            <article className="surface-card order-card" key={order.id}>
              <h2>{order.id}</h2>
              <p>{order.status}</p>
            </article>
          ))}
        </div>
      </section>
    </StorefrontLayout>
  )
}

import { AdminLayout } from '../../components/layout/AdminLayout.jsx'
import { adminMetrics } from '../../data/adminMetrics.js'

export default function AdminDashboardPage() {
  return (
    <AdminLayout title="لوحة التحكم">
      <section className="metric-grid">
        {adminMetrics.map((metric) => (
          <article className="surface-card metric-card" key={metric.id}>
            <span>{metric.label}</span>
            <strong>{metric.value}</strong>
          </article>
        ))}
      </section>
    </AdminLayout>
  )
}

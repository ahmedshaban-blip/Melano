import { TopProductsTable } from './analytics-tables/TopProductsTable.jsx'
import { WishlistInsightsTable } from './analytics-tables/WishlistInsightsTable.jsx'
import { TopCustomersTable } from './analytics-tables/TopCustomersTable.jsx'

export function AnalyticsTables({
  topProducts,
  wishlistInsights,
  topCustomers,
  isLoading,
}) {
  return (
    <section className="dashboard-details-grid" style={{ gridTemplateColumns: '1fr', gap: '24px', marginBottom: '24px' }}>
      <TopProductsTable topProducts={topProducts} isLoading={isLoading} />
      <WishlistInsightsTable wishlistInsights={wishlistInsights} isLoading={isLoading} />
      <TopCustomersTable topCustomers={topCustomers} isLoading={isLoading} />
    </section>
  )
}

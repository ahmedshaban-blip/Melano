import { OrderStatusCard } from './analytics-breakdown/OrderStatusCard.jsx'
import { BrandSalesCard } from './analytics-breakdown/BrandSalesCard.jsx'

export function AnalyticsBreakdownCards({
  orderStatusDistribution,
  brandSales,
  isLoading,
}) {
  return (
    <section className="dashboard-details-grid dashboard-details-grid--equal" style={{ marginBottom: '24px' }}>
      {/* Order Status Card */}
      <OrderStatusCard orderStatusDistribution={orderStatusDistribution} isLoading={isLoading} />

      {/* Brand Sales Distribution */}
      <BrandSalesCard brandSales={brandSales} isLoading={isLoading} />
    </section>
  )
}

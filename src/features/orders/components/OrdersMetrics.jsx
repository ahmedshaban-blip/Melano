import { buildOrdersMetricCards } from './orders-metrics/ordersMetricCards.js'
import { OrdersMetricCard } from './orders-metrics/OrdersMetricCard.jsx'

export function OrdersMetrics({
  isLoading,
  totalOrders = 0,
  newOrders = 0,
  processingOrders = 0,
  pendingOrders = 0,
  shippedOrders = 0,
  deliveredOrders = 0,
  completedOrders = 0,
  cancelledOrders = 0,
  statusFilter = 'all',
  setStatusFilter,
}) {
  const cards = buildOrdersMetricCards({
    totalOrders,
    newOrders,
    processingOrders,
    pendingOrders,
    shippedOrders,
    deliveredOrders,
    completedOrders,
    cancelledOrders,
  })

  const handleCardClick = (key) => {
    if (setStatusFilter) {
      setStatusFilter(key)
    }
  }

  return (
    <section className="metrics-grid-container">
      {cards.map((card) => {
        const isActive = statusFilter === card.key || (statusFilter === 'all' && card.key === 'all')
        return (
          <OrdersMetricCard
            key={card.key}
            card={card}
            isActive={isActive}
            isLoading={isLoading}
            onSelect={() => handleCardClick(card.key)}
          />
        )
      })}
    </section>
  )
}

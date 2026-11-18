export function filterActivities(activities, activityFilter) {
  return activities.filter(event => {
    if (activityFilter === 'all') return true
    if (activityFilter === 'unread') return !event.isRead
    if (activityFilter === 'orders') return event.id.startsWith('order-')
    if (activityFilter === 'stock') return event.id.startsWith('stock-')
    if (activityFilter === 'products') return event.id.startsWith('product-')
    if (activityFilter === 'customers') return event.id.startsWith('customer-')
    return true
  })
}

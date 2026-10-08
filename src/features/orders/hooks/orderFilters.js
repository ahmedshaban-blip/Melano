import { normalizeArabic } from '../../catalog/index.js'
import { orderStatusLabels } from '../services/orderService.js'

function getNormalizedStatus(order) {
  return {
    key: normalizeArabic(order.status),
    label: normalizeArabic(orderStatusLabels[order.status] || ''),
  }
}

export function orderMatchesStatusFilter(order, statusFilter) {
  if (!statusFilter || statusFilter === 'all') return true

  const normFilter = normalizeArabic(statusFilter)
  const { key, label } = getNormalizedStatus(order)

  return (
    order.status === statusFilter ||
    key === normFilter ||
    label === normFilter ||
    label.includes(normFilter) ||
    normFilter.includes(label)
  )
}

export function orderMatchesSearchTerm(order, searchTerm) {
  if (!searchTerm || !searchTerm.trim()) return true

  const term = normalizeArabic(searchTerm)
  const { key, label } = getNormalizedStatus(order)
  const itemsMatch = (order.items || []).some((item) => normalizeArabic(item.name).includes(term))

  return (
    normalizeArabic(order.id).includes(term) ||
    normalizeArabic(order.client).includes(term) ||
    (order.phone || '').includes(term) ||
    normalizeArabic(order.address || '').includes(term) ||
    key.includes(term) ||
    label.includes(term) ||
    itemsMatch
  )
}

export function filterOrders(orders = [], { statusFilter = 'all', searchTerm = '' } = {}) {
  return orders.filter(
    (order) => orderMatchesStatusFilter(order, statusFilter) && orderMatchesSearchTerm(order, searchTerm),
  )
}
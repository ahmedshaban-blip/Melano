import { normalizeArabic } from '../../../../catalog/index.js'

/**
 * Pure result mappers for the command palette. Kept out of the search hook so
 * the debounce/async flow stays small.
 */

export function filterStaticNavigation(navigation, trimmed) {
  const normalized = normalizeArabic(trimmed)
  return navigation.filter(item =>
    normalizeArabic(item.title).includes(normalized)
  )
}

export function mapProductMatches(products) {
  return (products || []).map(p => ({
    type: 'product',
    title: p.title,
    subtitle: `براند: ${p.brand || 'ميلانو'} - ${p.price} ج.م`,
    icon: 'inventory',
    path: `/admin/inventory/${p.id}/edit`
  }))
}

export function mapOrderMatches(orders) {
  return (orders || []).map(o => {
    const num = o.order_number || (o.id ? o.id.slice(0, 8) : '')
    return {
      type: 'order',
      title: `طلب #${num}`,
      subtitle: `العميل: ${o.customers?.full_name || 'زائر'} | ${o.status || 'جديد'} | ${o.total_amount || 0} ج.م`,
      icon: 'shopping_bag',
      path: `/admin/orders?orderId=${o.id}&orderNumber=${encodeURIComponent(num)}`
    }
  })
}

export function mapClientMatches(clients) {
  return (clients || []).map(c => ({
    type: 'client',
    title: c.full_name || 'عميل',
    subtitle: `هاتف: ${c.phone || 'غير مسجل'} ${c.email ? '| ' + c.email : ''}`,
    icon: 'person',
    path: `/admin/clients`
  }))
}

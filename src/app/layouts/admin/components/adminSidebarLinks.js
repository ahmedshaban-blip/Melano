// Admin sidebar navigation, in display order. `end` marks links whose active
// state must not match their own child routes.
export const ADMIN_SIDEBAR_LINKS = [
  { to: '/admin', end: true, icon: 'dashboard', label: 'لوحة القيادة' },
  { to: '/admin/inventory', end: true, icon: 'inventory_2', label: 'المخزون' },
  { to: '/admin/inventory/image-audit', icon: 'image_search', label: 'فحص الصور' },
  { to: '/admin/orders', icon: 'receipt_long', label: 'الطلبات' },
  { to: '/admin/clients', icon: 'group', label: 'العملاء' },
  { to: '/admin/analytics', icon: 'trending_up', label: 'التحليلات' },
  { to: '/admin/search-insights', icon: 'manage_search', label: 'بحث العملاء' },
]

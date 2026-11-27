import { DEFAULT_MIN_STOCK, productImageUrlFallback } from '../../../catalog/index.js'

export function buildStockNotifications(products, storeMinStockLevel = DEFAULT_MIN_STOCK) {
  const notifications = []
  let outOfStockCount = 0
  let lowStockCount = 0

  for (const p of products || []) {
    if (p.status === 'غير نشط') continue
    const minLevel = p.min_stock_level ?? storeMinStockLevel ?? DEFAULT_MIN_STOCK
    const qty = p.quantity ?? 0

    if (qty === 0) {
      outOfStockCount++
      notifications.push({
        id: `out-${p.id}`,
        productId: p.id,
        title: p.title,
        brand: p.brand,
        type: 'out_of_stock',
        severity: 'danger',
        message: `نفد المنتج "${p.title}" من المخزون تماماً!`,
        quantity: 0,
        minLevel,
        imageUrl: p.image_urls?.[0] || productImageUrlFallback(),
        createdAt: new Date().toISOString(),
      })
    } else if (qty <= minLevel) {
      lowStockCount++
      notifications.push({
        id: `low-${p.id}`,
        productId: p.id,
        title: p.title,
        brand: p.brand,
        type: 'low_stock',
        severity: 'warning',
        message: `وصل المنتج "${p.title}" إلى حد الأمان (${qty} قطعة متبقية، الحد الأدنى: ${minLevel})`,
        quantity: qty,
        minLevel,
        imageUrl: p.image_urls?.[0] || productImageUrlFallback(),
        createdAt: new Date().toISOString(),
      })
    }
  }

  return {
    notifications,
    outOfStockCount,
    lowStockCount,
    totalAlerts: notifications.length,
  }
}

import { supabase } from '../lib/supabaseClient.js'
import { productImageUrlFallback } from './productService.js'

export const DEFAULT_MIN_STOCK = 5

export async function fetchStockNotifications() {
  try {
    let { data: products, error } = await supabase
      .from('products')
      .select('id, title, brand, quantity, min_stock_level, image_urls, price, status')
      .order('quantity', { ascending: true })

    if (error) {
      // Retry without min_stock_level column in case DB schema doesn't have it yet
      const retry = await supabase
        .from('products')
        .select('id, title, brand, quantity, image_urls, price, status')
        .order('quantity', { ascending: true })
      products = retry.data
      error = retry.error
    }

    if (error) {
      console.error('Error fetching stock notifications:', error)
      return { notifications: [], outOfStockCount: 0, lowStockCount: 0, totalAlerts: 0 }
    }

    const notifications = []
    let outOfStockCount = 0
    let lowStockCount = 0

    for (const p of products || []) {
      const minLevel = p.min_stock_level ?? DEFAULT_MIN_STOCK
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
          createdAt: new Date().toISOString()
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
          createdAt: new Date().toISOString()
        })
      }
    }

    return {
      notifications,
      outOfStockCount,
      lowStockCount,
      totalAlerts: notifications.length
    }
  } catch (err) {
    console.error('Error in fetchStockNotifications:', err)
    return { notifications: [], outOfStockCount: 0, lowStockCount: 0, totalAlerts: 0 }
  }
}

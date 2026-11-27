import { supabase } from '../../../../lib/supabaseClient.js'
import { DEFAULT_MIN_STOCK, parseMinStockLevel } from '../../../catalog/index.js'
import { buildStockNotifications } from './stockNotificationBuilder.js'

export { DEFAULT_MIN_STOCK }

const EMPTY_RESULT = { notifications: [], outOfStockCount: 0, lowStockCount: 0, totalAlerts: 0 }

export async function fetchStockNotifications() {
  try {
    const [productsRes, settingRes] = await Promise.all([
      supabase.from('products').select('*').order('quantity', { ascending: true }),
      Promise.resolve(supabase.from('settings').select('value').eq('key', 'min_stock_level').maybeSingle()).catch(
        () => ({ data: null, error: null })
      ),
    ])

    if (productsRes.error) {
      console.error('Error fetching stock notifications:', productsRes.error)
      return EMPTY_RESULT
    }

    const storeMinStockLevel = settingRes?.error
      ? DEFAULT_MIN_STOCK
      : parseMinStockLevel(settingRes?.data?.value, DEFAULT_MIN_STOCK)

    return buildStockNotifications(productsRes.data, storeMinStockLevel)
  } catch (err) {
    console.error('Error in fetchStockNotifications:', err)
    return EMPTY_RESULT
  }
}

import { supabase } from '../lib/supabaseClient.js'

const CUSTOMER_SERVICE_WHATSAPP_KEY = 'customer_service_phone'

export { CUSTOMER_SERVICE_WHATSAPP_KEY }

const settingsCache = new Map()

export async function getSettingsByKeys(keys) {
  const requestedKeys = [...new Set(keys)].filter(Boolean)
  const cacheKey = requestedKeys.slice().sort().join('|')
  const cached = settingsCache.get(cacheKey)
  if (cached && cached.expiresAt > Date.now()) return cached.value

  const { data, error } = await supabase
    .from('settings')
    .select('key,value')
    .in('key', requestedKeys)

  if (error) throw error

  const values = Object.fromEntries((data || []).map((row) => [row.key, row.value]))
  settingsCache.set(cacheKey, { value: values, expiresAt: Date.now() + 5 * 60 * 1000 })
  return values
}


export async function getSettingValue(key) {
  const { data, error } = await supabase
    .from('settings')
    .select('value')
    .eq('key', key)
    .maybeSingle()

  if (error) {
    throw error
  }

  return data?.value ?? null
}

export function getCustomerServiceWhatsApp() {
  return getSettingValue(CUSTOMER_SERVICE_WHATSAPP_KEY)
}

import { supabase } from '../../lib/supabaseClient.js'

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


const SETTING_VALUE_TTL_MS = 5 * 60 * 1000
const settingValueCache = new Map()

/* Shared and de-duplicated: the home page and the floating WhatsApp button both
   read `customer_service_phone` on the same load, which used to be two identical
   requests landing inside the entrance animation. Concurrent callers share one
   promise; a failed request is not cached. */
export function getSettingValue(key) {
  const cached = settingValueCache.get(key)
  if (cached && cached.expiresAt > Date.now()) return cached.promise

  const promise = (async () => {
    const { data, error } = await supabase
      .from('settings')
      .select('value')
      .eq('key', key)
      .maybeSingle()

    if (error) throw error
    return data?.value ?? null
  })()

  settingValueCache.set(key, { promise, expiresAt: Date.now() + SETTING_VALUE_TTL_MS })
  promise.catch(() => settingValueCache.delete(key))
  return promise
}

export function getCustomerServiceWhatsApp() {
  return getSettingValue(CUSTOMER_SERVICE_WHATSAPP_KEY)
}

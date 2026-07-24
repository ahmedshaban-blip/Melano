import { supabase } from '../lib/supabaseClient.js'

export const CUSTOMER_SERVICE_WHATSAPP_KEY = 'customer_service_phone'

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

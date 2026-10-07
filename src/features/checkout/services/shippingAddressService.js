import { supabase } from '../../../lib/supabaseClient.js'

export function fetchCustomerAddressRow(userId) {
  return supabase
    .from('customers')
    .select('full_name, phone, address')
    .eq('id', userId)
    .maybeSingle()
}

export function updateCustomerAddresses(userId, addressValue) {
  return supabase.from('customers').update({ address: addressValue }).eq('id', userId)
}

export function updateCustomerShippingDetails(userId, name, phone, addresses) {
  return supabase
    .from('customers')
    .update({ full_name: name, phone, address: JSON.stringify(addresses) })
    .eq('id', userId)
}

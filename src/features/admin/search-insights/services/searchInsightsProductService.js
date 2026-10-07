import { supabase } from '../../../../lib/supabaseClient.js'

export function fetchActiveProductTitles() {
  return supabase.from('products').select('id, title').eq('status', 'نشط').order('title')
}

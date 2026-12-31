import { supabase } from '../../../lib/supabaseClient.js'

const ACTIVE_STATUS = 'نشط'
const CARD_FIELDS = 'id,slug,title,brand,category,description,price,original_price,quantity,tags,image_urls,created_at'

/* Home renders only the newest 4 arrivals and 4 sale rows, but still needs the
   full ordered list to derive categories. Two narrow reads replace one payload
   that carried description/image_urls/quantity for every active row. */
export async function activeHomeProductRows() {
  const { data: indexRows, error: indexError } = await supabase
    .from('products')
    .select('id,category,price,original_price')
    .eq('status', ACTIVE_STATUS)
    .order('created_at', { ascending: false })
  if (indexError) throw indexError

  const rows = indexRows || []
  const arrivalIds = rows.slice(0, 4).map((row) => row.id)
  const saleIds = rows
    .filter((row) => row.original_price && Number(row.original_price) > Number(row.price))
    .slice(0, 4)
    .map((row) => row.id)
  const ids = [...new Set([...arrivalIds, ...saleIds])]
  if (ids.length === 0) return rows

  const { data: cards, error: cardsError } = await supabase
    .from('products')
    .select(CARD_FIELDS)
    .in('id', ids)
  if (cardsError) throw cardsError

  const byId = new Map((cards || []).map((row) => [row.id, row]))
  return rows.map((row) => byId.get(row.id) || row)
}

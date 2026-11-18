import type { ProductRow } from './productRow.js'

/** Row of the `cart` table, optionally joined with its product. */
export interface CartRow {
  id: string
  user_id: string
  product_id: string
  quantity: number
  selected: boolean
  created_at?: string
  /** Populated when selecting `*, products(*)`. */
  products?: ProductRow | null
}

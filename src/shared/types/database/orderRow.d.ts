import type { OrderStatus, PaymentMethod } from './orderStatus.js'
import type { CustomerRow } from './customerRow.js'
import type { OrderItemRow } from './orderItemRow.js'

/** Row of the `orders` table, optionally joined with customer + items. */
export interface OrderRow {
  id: string
  order_number: string
  customer_id: string | null
  status: OrderStatus | string
  total_amount: number | string
  /**
   * Financial breakdown as recorded by `place_storefront_order` at purchase
   * time. These four are nullable with no database default, so `null` means the
   * order predates the columns and its breakdown must be inferred from
   * `total_amount`; a non-null value (including `0`) is a recorded fact.
   * Numeric columns arrive as strings from PostgREST.
   */
  subtotal_amount?: number | string | null
  shipping_fee?: number | string | null
  cod_fee?: number | string | null
  discount_amount?: number | string | null
  currency?: string
  shipping_address: string | null
  payment_method?: PaymentMethod | string
  placed_at: string | null
  created_at?: string
  updated_at?: string
  /** Populated when selecting `*, customers(*)`. */
  customers?: CustomerRow | null
  /** Populated when selecting `*, order_items(*)`. */
  order_items?: OrderItemRow[]
}

/**
 * Melano shared Supabase row typedefs (hand-maintained, gradual typing).
 *
 * Column shapes mirror `dataBase Tabels/*.md`. They exist so JSDoc in
 * `src/services/` can reference real row shapes and editors get
 * completions via `jsconfig.json` (`checkJs: true`, non-strict).
 * Policy is gradual: new/edited service code should carry JSDoc types,
 * legacy files may opt out per-file with `// @ts-nocheck`.
 *
 * Regenerating authoritative types with the Supabase CLI:
 *   1. `npm i -g supabase`
 *   2. `supabase login`
 *   3. From the repo root:
 *      `supabase gen types typescript --project-id <PROJECT_REF> --schema public > src/types/database.generated.ts`
 *      (find <PROJECT_REF> in the Supabase Dashboard project settings)
 *   4. Compare the generated `Tables<>` rows with the interfaces below and
 *      align any drift (new columns, renamed statuses).
 *
 * In JSDoc, reference these as e.g.:
 *   `@param {import('../types/database.js').CartRow} row`
 * (from `src/services/`; adjust the relative path per file).
 *
 * @module types/database
 */

/** Order lifecycle status stored in `orders.status`. */
export type OrderStatus = 'new' | 'processing' | 'shipped' | 'delivered' | 'cancelled'

/** Payment methods accepted by `place_storefront_order`. */
export type PaymentMethod = 'cash' | 'wallet'

/** Row of the `products` table. */
export interface ProductRow {
  id: string
  title: string
  category: string
  brand: string
  description: string | null
  price: number | string
  original_price: number | string | null
  previous_discounted_price?: number | string | null
  quantity: number
  min_stock_level?: number | null
  collection: string | null
  status: string
  tags: string[]
  image_urls: string[]
  image_source_type: string
  created_by: string | null
  created_at: string
  updated_at?: string
}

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

/** Row of the `orders` table, optionally joined with customer + items. */
export interface OrderRow {
  id: string
  order_number: string
  customer_id: string | null
  status: OrderStatus | string
  total_amount: number | string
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

/** Row of the `order_items` table. */
export interface OrderItemRow {
  id?: string
  order_id?: string
  product_id: string | null
  product_name: string
  quantity: number
  unit_price: number | string
  image_url?: string | null
  created_at?: string
}

/** Row of the `customers` table. */
export interface CustomerRow {
  id: string
  full_name: string
  email: string | null
  phone: string | null
  avatar_initials: string | null
  loyalty_tier?: string | null
  address?: string | null
  created_at?: string
  updated_at?: string
}

/** Arguments accepted by `createStorefrontOrder` (client side). */
export interface PlaceStorefrontOrderArgs {
  customerId: string | null
  shippingAddress: string
  paymentMethod?: PaymentMethod | string
  items: Array<{ productId: string; quantity: number }>
}

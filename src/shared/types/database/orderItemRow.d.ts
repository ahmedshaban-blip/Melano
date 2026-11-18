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

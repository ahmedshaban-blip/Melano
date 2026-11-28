/** Row of the `products` table. */
export interface ProductRow {
  id: string
  slug: string | null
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

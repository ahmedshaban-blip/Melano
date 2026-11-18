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

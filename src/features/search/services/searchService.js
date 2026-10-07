import { supabase } from '../../../lib/supabaseClient.js'

export const SEARCH_LIMIT_PER_SECTION = 4
export const SEARCH_DEBOUNCE_MS = 150

export function debounce(fn, wait = SEARCH_DEBOUNCE_MS) {
  let timer = null
  return (...args) => {
    clearTimeout(timer)
    timer = setTimeout(() => fn(...args), wait)
  }
}

async function safeQuery(queryFn, label) {
  try {
    const { data } = await queryFn()
    return data || []
  } catch (err) {
    console.error(`Error searching ${label}:`, err)
    return []
  }
}

export async function searchProductsSection(term, limit = SEARCH_LIMIT_PER_SECTION) {
  return safeQuery(
    () =>
      supabase
        .from('products')
        .select('id, title, brand, price')
        .or(`title.ilike.%${term}%,brand.ilike.%${term}%,category.ilike.%${term}%`)
        .limit(limit),
    'products',
  )
}

export async function searchOrdersSection(term, limit = SEARCH_LIMIT_PER_SECTION) {
  const cleanTerm = term.replace(/^[#\s]+/, '').trim()
  const rawNumTerm = cleanTerm.replace(/^[A-Za-z]+-?/, '').trim()
  let orConditions = `order_number.ilike.%${cleanTerm}%,shipping_address.ilike.%${cleanTerm}%`
  if (rawNumTerm && rawNumTerm !== cleanTerm) {
    orConditions += `,order_number.ilike.%${rawNumTerm}%`
  }
  return safeQuery(
    () =>
      supabase
        .from('orders')
        .select('id, order_number, shipping_address, total_amount, status, customers(full_name, phone)')
        .or(orConditions)
        .limit(limit),
    'orders',
  )
}

export async function searchCustomersSection(term, limit = SEARCH_LIMIT_PER_SECTION) {
  return safeQuery(
    () =>
      supabase
        .from('customers')
        .select('id, full_name, phone, email')
        .or(`full_name.ilike.%${term}%,phone.ilike.%${term}%,email.ilike.%${term}%`)
        .limit(limit),
    'customers',
  )
}

export async function searchCatalog(term, { limit = SEARCH_LIMIT_PER_SECTION } = {}) {
  const trimmed = (term || '').trim()
  if (!trimmed) return { products: [], orders: [], customers: [] }
  const [products, orders, customers] = await Promise.all([
    searchProductsSection(trimmed, limit),
    searchOrdersSection(trimmed, limit),
    searchCustomersSection(trimmed, limit),
  ])
  return { products, orders, customers }
}

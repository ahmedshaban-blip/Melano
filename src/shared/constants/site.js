import { productUrlPath } from '../utils/productSlug.js'

export const SITE_URL = import.meta.env.VITE_SITE_URL || 'https://melano.store'

export const WHATSAPP_NUMBER = import.meta.env.VITE_WHATSAPP_NUMBER || ''

export const ROUTES = {
  HOME: '/',
  COLLECTION: '/collection',
  SEARCH: '/search',
  OFFERS: '/offers',
  CATEGORIES: '/categories',
  BRANDS: '/brands',
  PRODUCT_DETAILS: (productOrId) => productUrlPath(productOrId),
  WISHLIST: '/wishlist',
  CART: '/cart',
  SHIPPING: '/checkout/shipping',
  PAYMENT: '/checkout/payment',
  LOGIN: '/login',
  SIGNUP: '/signup',
  ACCOUNT: '/account',
  ADMIN: '/admin',
  ADMIN_INVENTORY: '/admin/inventory',
  ADMIN_ORDERS: '/admin/orders',
  ADMIN_CLIENTS: '/admin/clients',
  ADMIN_ANALYTICS: '/admin/analytics',
  ADMIN_SEARCH_INSIGHTS: '/admin/search-insights',
}

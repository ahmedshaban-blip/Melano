import { products } from './products.js'

export const cartItems = [
  {
    id: 'cart-luminous-silk-serum',
    product: products[0],
    quantity: 1,
    detail: 'اللون: فينيسيان ريد',
  },
  {
    id: 'cart-velvet-rose-cream',
    product: products[1],
    quantity: 1,
    detail: 'الحجم: 30 مل',
  },
]

export const wishlistItems = [products[0], products[2]]

export const recentOrders = [
  {
    id: 'MLN-1048',
    placedAt: '2026-06-12',
    status: 'قيد التحضير',
    total: 1580,
  },
  {
    id: 'MLN-1041',
    placedAt: '2026-05-28',
    status: 'تم التوصيل',
    total: 740,
  },
]

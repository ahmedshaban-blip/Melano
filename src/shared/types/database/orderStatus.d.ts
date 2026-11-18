/** Order lifecycle status stored in `orders.status`. */
export type OrderStatus = 'new' | 'processing' | 'shipped' | 'delivered' | 'cancelled'

/** Payment methods accepted by `place_storefront_order`. */
export type PaymentMethod = 'cash' | 'wallet'

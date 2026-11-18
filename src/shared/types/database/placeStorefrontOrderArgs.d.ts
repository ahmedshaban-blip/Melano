import type { PaymentMethod } from './orderStatus.js'

/** Arguments accepted by `createStorefrontOrder` (client side). */
export interface PlaceStorefrontOrderArgs {
  customerId: string | null
  shippingAddress: string
  paymentMethod?: PaymentMethod | string
  items: Array<{ productId: string; quantity: number }>
}

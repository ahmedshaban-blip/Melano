import { OrderDetailsStatusRow } from './OrderDetailsStatusRow.jsx'
import { OrderDetailsCustomerCard } from './OrderDetailsCustomerCard.jsx'
import { OrderDetailsShippingCard } from './OrderDetailsShippingCard.jsx'
import { OrderDetailsItemsTable } from './OrderDetailsItemsTable.jsx'
import { OrderDetailsPriceBreakdown } from './OrderDetailsPriceBreakdown.jsx'

export function OrderDetailsContent({
  order,
  isUpdatingStatus,
  onStatusChange,
  subtotal,
  shippingFee,
  codFee,
  discount,
  grandTotal,
  isCashOnDelivery,
  paymentMethodLabel,
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Status and Action Row */}
      <OrderDetailsStatusRow order={order} isUpdatingStatus={isUpdatingStatus} onStatusChange={onStatusChange} />
      {/* Customer and Contact Details */}
      <OrderDetailsCustomerCard order={order} paymentMethodLabel={paymentMethodLabel} />
      {/* Shipping Address */}
      <OrderDetailsShippingCard order={order} />
      {/* Order Items Table */}
      <OrderDetailsItemsTable order={order} />
      {/* Price Breakdown */}
      <OrderDetailsPriceBreakdown order={order} subtotal={subtotal} shippingFee={shippingFee} codFee={codFee} discount={discount} grandTotal={grandTotal} isCashOnDelivery={isCashOnDelivery} />
    </div>
  )
}

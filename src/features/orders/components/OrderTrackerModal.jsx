import { isCancelledStatus } from '../constants/orderStatus.js'
import { calculateOrderFinancials } from '../services/orderFinancialsService.js'
import { useOrderTrackerModalState } from './order-tracker/useOrderTrackerModalState.js'
import { resolveOrderNumber, resolveCanReorder } from './order-tracker/trackerOrderMeta.js'
import {
  OrderFinancialSummary,
  OrderInfoGrid,
  OrderItemsList,
  OrderStatusStepper,
  OrderTrackerActions,
  OrderTrackerHeader,
} from './order-tracker/index.js'

export function OrderTrackerModal({ order, onClose, onReorder }) {
  const { supportPhone, isReordering, setIsReordering, financialSettings } = useOrderTrackerModalState()

  const isCancelled = isCancelledStatus(order.status)
  const orderNumber = resolveOrderNumber(order)
  const canReorder = resolveCanReorder(order)

  const financials = calculateOrderFinancials(order, financialSettings)
  const { subtotal, shippingFee, codFee, discount, grandTotal, isCashOnDelivery, paymentMethodLabel, items: financialItems } = financials

  const handleReorderClick = async () => {
    if (!onReorder || isReordering) return
    setIsReordering(true)
    try {
      await onReorder(order)
    } finally {
      setIsReordering(false)
    }
  }

  const whatsappMessage = encodeURIComponent(`السلام عليكم، أود الاستفسار عن طلبي رقم: #${orderNumber}`)

  return (
    <div className="order-details-modal" role="dialog" aria-modal="true" aria-labelledby="order-tracker-modal-title">
      <div className="order-details-modal__backdrop" onClick={onClose} />
      <section className="order-details-modal__panel" style={{ maxWidth: '640px' }}>
        <OrderTrackerHeader order={order} orderNumber={orderNumber} onClose={onClose} />

        <div className="order-details-modal__body" dir="rtl">
          {/* Visual Order Status Tracker */}
          <OrderStatusStepper status={order.status} isCancelled={isCancelled} />

          {/* Action Header: Re-order & WhatsApp Support */}
          <OrderTrackerActions
            canReorder={canReorder}
            isReordering={isReordering}
            onReorder={handleReorderClick}
            supportPhone={supportPhone}
            whatsappMessage={whatsappMessage}
          />

          {/* Shipping Address */}
          <OrderInfoGrid order={order} />

          {/* Products List */}
          <OrderItemsList items={financialItems} />

          {/* Financial Summary */}
          <OrderFinancialSummary
            codFee={codFee}
            discount={discount}
            grandTotal={grandTotal}
            isCashOnDelivery={isCashOnDelivery}
            paymentMethodLabel={paymentMethodLabel}
            shippingFee={shippingFee}
            subtotal={subtotal}
          />
        </div>
      </section>
    </div>
  )
}

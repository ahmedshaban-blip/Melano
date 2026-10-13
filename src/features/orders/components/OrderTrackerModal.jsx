import { useEffect, useState } from 'react'
import { getCustomerServiceWhatsApp } from '../../../shared/services/settingsService.js'
import { normalizeWhatsAppPhone } from '../../../shared/utils/whatsapp.js'
import { isCancelledStatus, isCompletedStatus } from '../constants/orderStatus.js'
import { calculateOrderFinancials, fetchOrderFinancialSettings } from '../services/orderFinancialsService.js'
import {
  OrderFinancialSummary,
  OrderInfoGrid,
  OrderItemsList,
  OrderStatusStepper,
  OrderTrackerActions,
  OrderTrackerHeader,
} from './order-tracker/index.js'

export function OrderTrackerModal({ order, onClose, onReorder }) {
  const [supportPhone, setSupportPhone] = useState(null)
  const [isReordering, setIsReordering] = useState(false)
  const [financialSettings, setFinancialSettings] = useState({ shippingFee: 50, codFee: 15 })

  const isCancelled = isCancelledStatus(order.status)
  const isCompleted = isCompletedStatus(order.status)
  // `orderFromRow` publishes the human-facing order number on `id` and keeps
  // the row PK on `rowId`, so `id` is the order number for view models and is
  // never truncated. The raw `orders` row — still what
  // `getOrCreateCustomerProfile()` hands the account page — carries the same
  // value on `order_number`, so it is read first to keep that caller showing
  // the order number instead of the row PK.
  const orderNumber = order.order_number || order.id || 'غير محدد'
  // `orderFromRow` maps line items onto `items`; a raw row still reaches this
  // modal with `order_items`. Reading only the raw column left `canReorder`
  // permanently false, hiding the 1-click re-order button for view models.
  const canReorder = Boolean(order.items?.length ?? order.order_items?.length)

  // Fetch Admin Customer Service Phone & Supabase Settings (cod_fee, shipping_fee)
  useEffect(() => {
    let isMounted = true
    getCustomerServiceWhatsApp()
      .then((val) => {
        if (isMounted) {
          setSupportPhone(normalizeWhatsAppPhone(val))
        }
      })
      .catch(() => {
        if (isMounted) {
          setSupportPhone(null)
        }
      })

    fetchOrderFinancialSettings().then((settings) => {
      if (isMounted) {
        setFinancialSettings(settings)
      }
    })

    return () => {
      isMounted = false
    }
  }, [])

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

          {/* Shipping Address & Status info */}
          <OrderInfoGrid order={order} isCompleted={isCompleted} isCancelled={isCancelled} />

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
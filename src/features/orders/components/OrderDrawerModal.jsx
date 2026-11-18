import { orderStatusLabels } from '../services/orderService.js'
import { getWhatsAppUrl } from '../../../shared/utils/whatsappTemplates.js'
import { calculateOrderFinancials } from '../services/orderFinancialsService.js'
import { useOrderFinancialSettings } from '../hooks/useOrderFinancialSettings.js'
import { splitAddressParts } from './order-drawer/orderDrawerHelpers.js'
import { buildOrderCopyText } from './order-drawer/orderDrawerCopy.js'
import { OrderDrawerMeta } from './order-drawer/OrderDrawerMeta.jsx'
import { OrderDrawerItems } from './order-drawer/OrderDrawerItems.jsx'
import { OrderDrawerShippingInfo } from './order-drawer/OrderDrawerShippingInfo.jsx'
import { OrderDrawerTotals } from './order-drawer/OrderDrawerTotals.jsx'
import { OrderDrawerFooter } from './order-drawer/OrderDrawerFooter.jsx'

export function OrderDrawerModal({
  isDrawerOpen,
  setIsDrawerOpen,
  selectedOrder,
}) {
  const financialSettings = useOrderFinancialSettings()

  if (!selectedOrder) return null

  const financials = calculateOrderFinancials(selectedOrder, financialSettings)
  const { subtotal, shippingFee, codFee, discount, grandTotal, isCashOnDelivery, paymentMethodLabel } = financials

  const { parts, hasParts } = splitAddressParts(selectedOrder.address)
  const phoneNumber = hasParts ? parts[1] : (selectedOrder.phone || '')

  const handleCopyDetails = () => {
    navigator.clipboard.writeText(buildOrderCopyText(selectedOrder, { parts, hasParts }))
      .then(() => alert('تم نسخ تفاصيل الطلب بنجاح!'))
      .catch((err) => console.error('Failed to copy details: ', err))
  }

  const statusLabel = orderStatusLabels[selectedOrder.status] || selectedOrder.status
  const whatsappUrl = getWhatsAppUrl({
    phone: phoneNumber,
    customerName: selectedOrder.client,
    orderId: selectedOrder.id,
    status: statusLabel,
  })

  return (
    <>
      <div className={`product-drawer-overlay ${isDrawerOpen ? 'show' : ''}`} onClick={() => setIsDrawerOpen(false)}></div>
      <div className={`product-drawer-container ${isDrawerOpen ? 'show' : ''}`} style={{ maxWidth: '480px' }}>
        <div className="drawer-header">
          <h3>تفاصيل الطلب</h3>
          <button className="close-btn" onClick={() => setIsDrawerOpen(false)}>
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>
        <div className="drawer-body">
          <OrderDrawerMeta order={selectedOrder} />
          <OrderDrawerItems order={selectedOrder} />
          <OrderDrawerShippingInfo order={selectedOrder} parts={parts} hasParts={hasParts} />
          <OrderDrawerTotals
            subtotal={subtotal}
            shippingFee={shippingFee}
            codFee={codFee}
            discount={discount}
            grandTotal={grandTotal}
            isCashOnDelivery={isCashOnDelivery}
            paymentMethodLabel={paymentMethodLabel}
            totalRaw={selectedOrder.totalRaw}
          />
        </div>

        <OrderDrawerFooter
          whatsappUrl={whatsappUrl}
          onCopy={handleCopyDetails}
          onClose={() => setIsDrawerOpen(false)}
        />
      </div>
    </>
  )
}

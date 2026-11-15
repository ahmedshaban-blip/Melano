import OrderSummaryPanel from '../../OrderSummaryPanel.jsx'
import { Icon } from '../../WalletProofUpload.jsx'

export default function PaymentSidebar({
  activeItems,
  codFee,
  freeShippingThreshold,
  isConfirming,
  onConfirm,
  paymentMethod,
  shippingFee,
  subtotal,
  total,
}) {
  return (
    <div className="payment-sidebar">
      <OrderSummaryPanel
        activeItems={activeItems}
        shippingFee={shippingFee}
        subtotal={subtotal}
        total={total}
        codFee={codFee}
        paymentMethod={paymentMethod}
        freeShippingThreshold={freeShippingThreshold}
      />
      <button className="payment-confirm" disabled={isConfirming} type="button" onClick={onConfirm}>
        {isConfirming ? 'جاري المعالجة...' : 'تأكيد الطلب'}
        <Icon>{isConfirming ? 'progress_activity' : 'arrow_back'}</Icon>
      </button>
      <p className="payment-secure-note">
        <Icon>lock</Icon>
        دفع آمن ومشفّر
      </p>
    </div>
  )
}

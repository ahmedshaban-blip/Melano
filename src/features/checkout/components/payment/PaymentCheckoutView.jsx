import { MelanoLoader } from '../../../../shared/ui/MelanoLoader.jsx'
import ShippingForm from '../../ShippingForm.jsx'
import PaymentErrorMessage from './PaymentErrorMessage.jsx'
import PaymentMethodPanel from './PaymentMethodPanel.jsx'
import PaymentSidebar from './PaymentSidebar.jsx'
import PaymentSuccessDialog from './PaymentSuccessDialog.jsx'
import { PaymentHero } from './PaymentHero.jsx'

export function PaymentCheckoutView({
  user,
  shipping,
  settings,
  paymentMethod,
  setPaymentMethod,
  activeItems,
  totals,
  order,
  errorMessage,
  freeShippingThreshold,
  isLoadingProduct,
}) {
  return (
    <div className="payment-page" dir="rtl">
      <main className="payment-main app-container">
        <PaymentHero />

        <PaymentErrorMessage>{errorMessage || shipping.errorMessage}</PaymentErrorMessage>

        {isLoadingProduct ? (
          <MelanoLoader message="جاري تحميل تفاصيل المنتج..." minHeight="30vh" />
        ) : (
          <div className="payment-layout">
            <div className="payment-content">
              <ShippingForm user={user} {...shipping} />
              <PaymentMethodPanel
                customerPhone={settings.customerPhone}
                instapayAddress={settings.instapayAddress}
                instapayPhone={settings.instapayPhone}
                paymentMethod={paymentMethod}
                setPaymentMethod={setPaymentMethod}
                walletNumber={settings.walletNumber}
              />
            </div>

            <PaymentSidebar
              activeItems={activeItems}
              codFee={settings.codFee}
              freeShippingThreshold={freeShippingThreshold}
              isConfirming={order.isConfirming}
              onConfirm={order.handleSubmit}
              paymentMethod={paymentMethod}
              shippingFee={totals.shippingFee}
              subtotal={totals.subtotal}
              total={totals.total}
            />
          </div>
        )}
      </main>

      {order.isConfirmed ? (
        <PaymentSuccessDialog
          confirmedOrderNumber={order.confirmedOrderNumber}
          customerPhone={settings.customerPhone}
          onClose={() => order.setIsConfirmed(false)}
          paymentMethod={paymentMethod}
        />
      ) : null}
    </div>
  )
}

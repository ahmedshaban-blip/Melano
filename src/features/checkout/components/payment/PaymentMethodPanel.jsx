import WalletProofUpload, {
  CashOnDeliveryNote,
  Icon,
  PaymentMethodSelector,
} from '../../WalletProofUpload.jsx'

export default function PaymentMethodPanel({
  customerPhone,
  instapayAddress,
  instapayPhone,
  paymentMethod,
  setPaymentMethod,
  walletNumber,
}) {
  return (
    <section className="payment-panel" aria-labelledby="payment-method-title">
      <h2 id="payment-method-title">
        <Icon>account_balance_wallet</Icon>
        اختيار طريقة الدفع
      </h2>

      <PaymentMethodSelector paymentMethod={paymentMethod} onChange={setPaymentMethod} />

      {paymentMethod === 'cash' ? (
        <CashOnDeliveryNote />
      ) : (
        <WalletProofUpload
          walletNumber={walletNumber}
          instapayAddress={instapayAddress}
          instapayPhone={instapayPhone}
          customerPhone={customerPhone}
        />
      )}
    </section>
  )
}

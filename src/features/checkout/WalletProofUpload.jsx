import { useMemo } from 'react'
import {
  formatPhoneDisplay,
  getTransferInstructions,
  getWhatsAppPhone,
  paymentInstructions,
  splitWalletNumbers,
} from './paymentUtils.js'
import { WalletBox } from './components/payment/WalletBox.jsx'
import { PaymentInstructions } from './components/payment/PaymentInstructions.jsx'

export { Icon } from './components/payment/PaymentIcon.jsx'
export { PaymentMethodSelector } from './components/payment/PaymentMethodSelector.jsx'
export { CashOnDeliveryNote } from './components/payment/CashOnDeliveryNote.jsx'

export default function WalletProofUpload({ walletNumber, instapayAddress, instapayPhone, customerPhone }) {
  const wallets = useMemo(() => splitWalletNumbers(walletNumber), [walletNumber])

  return (
    <div className="payment-wallet-details">
      <div className="payment-wallet-grid" style={{ display: 'grid', gap: 'var(--space-3)', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))' }}>
        {wallets.map((wallet, idx) => (
          <WalletBox
            key={wallet}
            label={`رقم محفظة كاش ${wallets.length > 1 ? `#${idx + 1}` : ''}`}
            copyValue={wallet}
            copyLabel="نسخ رقم المحفظة"
            displayValue={formatPhoneDisplay(wallet)}
          />
        ))}
        {instapayAddress && (
          <WalletBox
            label="عنوان إنستا باي (IPA)"
            copyValue={instapayAddress}
            copyLabel="نسخ عنوان إنستا باي"
            displayValue={instapayAddress}
          />
        )}
        {instapayPhone && (
          <WalletBox
            label="رقم هاتف إنستا باي"
            copyValue={instapayPhone}
            copyLabel="نسخ رقم إنستا باي"
            displayValue={formatPhoneDisplay(instapayPhone)}
          />
        )}
      </div>
      <div className="payment-wallet-box payment-wallet-box--soft" style={{ marginTop: 'var(--space-3)' }}>
        <span>طريقة التحويل</span>
        <strong>{getTransferInstructions(wallets, instapayAddress, instapayPhone)}</strong>
        <small style={{ display: 'block', marginTop: 'var(--space-1)', fontWeight: 400, fontSize: '0.82rem', lineHeight: 1.5 }}>
          يرجى أخذ لقطة شاشة من إيصال التحويل، حيث ستحتاج إلى إرسالها لخدمة العملاء مع رقم الطلب لتأكيد الدفع.
        </small>
      </div>

      <PaymentInstructions instructions={paymentInstructions} />

      <a className="payment-whatsapp" href={`https://wa.me/${getWhatsAppPhone(customerPhone)}`}>
        تأكيد عبر واتساب
      </a>
    </div>
  )
}

import { useMemo } from 'react'
import {
  formatPhoneDisplay,
  getTransferInstructions,
  getWhatsAppPhone,
  paymentInstructions,
  splitWalletNumbers,
} from './paymentUtils.js'

export function Icon({ children, className = '' }) {
  return (
    <span className={`material-symbols-outlined payment-icon ${className}`} aria-hidden="true">
      {children}
    </span>
  )
}

function PaymentOption({ active, description, icon, label, onClick }) {
  return (
    <button
      className={`payment-method-card${active ? ' payment-method-card--active' : ''}`}
      type="button"
      onClick={onClick}
    >
      <Icon className="payment-method-card__icon">{icon}</Icon>
      <span>
        <strong>{label}</strong>
        <small>{description}</small>
      </span>
    </button>
  )
}

export function PaymentMethodSelector({ paymentMethod, onChange }) {
  return (
    <div className="payment-method-grid">
      <PaymentOption
        active={paymentMethod === 'cash'}
        description="ادفع عند استلام طلبك"
        icon="payments"
        label="الدفع عند الاستلام"
        onClick={() => onChange('cash')}
      />
      <PaymentOption
        active={paymentMethod === 'wallet'}
        description="فودافون كاش / إنستا باي"
        icon="account_balance"
        label="المحافظ الإلكترونية"
        onClick={() => onChange('wallet')}
      />
    </div>
  )
}

export function CashOnDeliveryNote() {
  return (
    <div className="payment-cash-note" style={{ display: 'grid', gap: 'var(--space-2)' }}>
      <div style={{ display: 'flex', gap: 'var(--space-2)', alignItems: 'flex-start' }}>
        <Icon>payments</Icon>
        <p style={{ margin: 0 }}>ستقوم بدفع قيمة طلبك نقداً في لحظة التسليم. يرجى التأكد من توفر المبلغ المطلوب لتسهيل عملية الاستلام.</p>
      </div>
      <div style={{ display: 'flex', gap: 'var(--space-2)', alignItems: 'flex-start', borderTop: '1px solid var(--color-outline-variant)', paddingTop: 'var(--space-2)', marginTop: 'var(--space-1)' }}>
        <Icon style={{ color: 'var(--color-primary)' }}>info</Icon>
        <p style={{ margin: 0, fontWeight: '600', color: 'var(--color-primary)' }}>
          برجاء ارسال رسالة الي خدمة العملاء لتاكيد الطلب وارسال رقم الطلب. (يرجى الاحتفاظ برقم الطلب عند إتمامه لتأكيده).
        </p>
      </div>
    </div>
  )
}

export default function WalletProofUpload({ walletNumber, instapayAddress, instapayPhone, customerPhone }) {
  const wallets = useMemo(() => splitWalletNumbers(walletNumber), [walletNumber])

  return (
    <div className="payment-wallet-details">
      <div className="payment-wallet-grid" style={{ display: 'grid', gap: 'var(--space-3)', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))' }}>
        {wallets.map((wallet, idx) => (
          <div className="payment-wallet-box" key={wallet}>
            <span>رقم محفظة كاش {wallets.length > 1 ? `#${idx + 1}` : ''}</span>
            <div>
              <button aria-label="نسخ رقم المحفظة" type="button" onClick={() => navigator.clipboard.writeText(wallet)}>
                <Icon>content_copy</Icon>
              </button>
              <strong dir="ltr">{formatPhoneDisplay(wallet)}</strong>
            </div>
          </div>
        ))}
        {instapayAddress && (
          <div className="payment-wallet-box">
            <span>عنوان إنستا باي (IPA)</span>
            <div>
              <button aria-label="نسخ عنوان إنستا باي" type="button" onClick={() => navigator.clipboard.writeText(instapayAddress)}>
                <Icon>content_copy</Icon>
              </button>
              <strong dir="ltr">{instapayAddress}</strong>
            </div>
          </div>
        )}
        {instapayPhone && (
          <div className="payment-wallet-box">
            <span>رقم هاتف إنستا باي</span>
            <div>
              <button aria-label="نسخ رقم إنستا باي" type="button" onClick={() => navigator.clipboard.writeText(instapayPhone)}>
                <Icon>content_copy</Icon>
              </button>
              <strong dir="ltr">{formatPhoneDisplay(instapayPhone)}</strong>
            </div>
          </div>
        )}
      </div>
      <div className="payment-wallet-box payment-wallet-box--soft" style={{ marginTop: 'var(--space-3)' }}>
        <span>طريقة التحويل</span>
        <strong>{getTransferInstructions(wallets, instapayAddress, instapayPhone)}</strong>
        <small style={{ display: 'block', marginTop: 'var(--space-1)', fontWeight: 400, fontSize: '0.82rem', lineHeight: 1.5 }}>
          يرجى أخذ لقطة شاشة من إيصال التحويل، حيث ستحتاج إلى إرسالها لخدمة العملاء مع رقم الطلب لتأكيد الدفع.
        </small>
      </div>

      <div className="payment-instructions">
        <h3>التعليمات</h3>
        <ul>
          {paymentInstructions.map((instruction) => (
            <li key={instruction}>
              <Icon>check_circle</Icon>
              <span>{instruction}</span>
            </li>
          ))}
        </ul>
      </div>

      <a className="payment-whatsapp" href={`https://wa.me/${getWhatsAppPhone(customerPhone)}`}>
        تأكيد عبر واتساب
      </a>
    </div>
  )
}

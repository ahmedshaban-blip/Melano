import { Icon } from './PaymentIcon.jsx'

export function WalletBox({ label, copyValue, copyLabel, displayValue }) {
  return (
    <div className="payment-wallet-box">
      <span>{label}</span>
      <div>
        <button aria-label={copyLabel} type="button" onClick={() => navigator.clipboard.writeText(copyValue)}>
          <Icon>content_copy</Icon>
        </button>
        <strong dir="ltr">{displayValue}</strong>
      </div>
    </div>
  )
}

import { Icon } from './PaymentIcon.jsx'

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

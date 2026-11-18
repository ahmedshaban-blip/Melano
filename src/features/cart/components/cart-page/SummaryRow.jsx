import { formatCurrency } from '../../../catalog/index.js'

export function SummaryRow({ label, amount, freeWhenZero = false }) {
  // A zero shipping fee means two different things and they must not look the
  // same. When the free-shipping rule waived the fee, say "مجاني" — it is good
  // news and matches the celebratory note beneath the summary. When nothing is
  // selected there is simply no order yet, so the row keeps the ordinary money
  // figure ("٠٫٠٠ ج.م.") rather than claiming a benefit that was not earned.
  const isFree = freeWhenZero && amount === 0
  return (
    <div className="shopping-cart-summary__row">
      <span>{label}</span>
      {isFree ? (
        <span style={{ color: 'var(--color-success, #1e7e34)', fontWeight: 'bold' }}>مجاني</span>
      ) : (
        <span>{formatCurrency(amount)}</span>
      )}
    </div>
  )
}

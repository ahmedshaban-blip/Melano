import { useState } from 'react'
import { Icon } from '../../WalletProofUpload.jsx'

/**
 * The order number is the one artifact the customer must carry away from
 * checkout (it is how they confirm the order over WhatsApp). Treat it as a
 * keepsake: legible, selectable, and copyable, with in-place confirmation.
 */
export function OrderNumberChip({ orderNumber }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(String(orderNumber))
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="payment-order-number">
      <span className="payment-order-number__value">{orderNumber}</span>
      <button
        type="button"
        className="payment-order-number__copy"
        onClick={handleCopy}
        aria-label="نسخ رقم الطلب"
      >
        <Icon>{copied ? 'check' : 'content_copy'}</Icon>
        <span>{copied ? 'تم النسخ' : 'نسخ'}</span>
      </button>
    </div>
  )
}

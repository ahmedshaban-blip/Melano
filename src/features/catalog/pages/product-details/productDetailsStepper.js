import { STOCK_EXCEEDED_MESSAGE } from '../../../../shared/ui/Toast.jsx'

// Both clamp to `maxStock`. That clamp used to be silent, so tapping `+` at
// the ceiling simply stopped with no explanation. It now raises the same
// toast the cart does (shared message, shared component), which keeps the two
// surfaces consistent and tells the shopper why the control stopped.
export function applyQuantityInput(val, { product, setQuantity, setStatusMessage, setStockNoticeKey }) {
  const maxStock = product?.quantity ?? 0
  if (maxStock <= 0) {
    setQuantity(1)
    return
  }
  const parsed = parseInt(val, 10)
  if (!isNaN(parsed)) {
    if (parsed > maxStock) {
      setStatusMessage(STOCK_EXCEEDED_MESSAGE)
      setStockNoticeKey((n) => n + 1)
    } else {
      setStatusMessage('')
    }
    const constrained = Math.max(1, Math.min(maxStock, parsed))
    setQuantity(constrained)
  }
}

export function applyQuantityStep(amount, { product, quantity, setQuantity, setStatusMessage, setStockNoticeKey }) {
  const maxStock = product?.quantity ?? 0
  if (maxStock <= 0) return
  // Decide against the current quantity rather than calling setState from
  // inside updater form, which would run a side effect during render.
  const next = quantity + amount
  if (next > maxStock) {
    setStatusMessage(STOCK_EXCEEDED_MESSAGE)
    setStockNoticeKey((n) => n + 1)
    setQuantity(maxStock)
    return
  }
  // A normal step clears a stale warning so the notice does not outlive the
  // condition that raised it.
  setStatusMessage('')
  setQuantity(Math.max(1, next))
}

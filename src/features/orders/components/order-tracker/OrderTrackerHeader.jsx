/**
 * Formats the order date shown in the tracker header.
 *
 * `orderFromRow` publishes the raw ISO timestamp on `createdAt` and the
 * pre-formatted Arabic string on `date`. Reading the raw `placed_at` /
 * `created_at` columns (which the view model does not carry) fed `undefined`
 * into the formatter and rendered "Invalid Date", so the view-model timestamp
 * is preferred and the pre-formatted `date` string is the fallback.
 * `formatPreciseArabicDate` is deliberately not reused here: it appends a clock
 * time, and this header is a date-only line.
 *
 * @param {object} order `orderFromRow` view model (or a raw `orders` row).
 * @returns {string}
 */
function orderDateLabel(order) {
  const rawPlacedAt = order.createdAt ?? order.placed_at ?? order.created_at
  if (rawPlacedAt) {
    const parsedDate = new Date(rawPlacedAt)
    if (!Number.isNaN(parsedDate.getTime())) {
      return parsedDate.toLocaleDateString('ar-EG', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    }
  }

  return order.date || ''
}

export function OrderTrackerHeader({ order, orderNumber, onClose }) {
  return (
    <header className="order-details-modal__header">
      <div>
        <h2 id="order-tracker-modal-title">تتبع الطلب <span dir="ltr" style={{ unicodeBidi: 'isolate' }}>#{orderNumber}</span></h2>
        <span style={{ fontSize: 'var(--font-size-body-sm)', color: 'var(--color-on-surface-variant)' }}>
          {orderDateLabel(order)}
        </span>
      </div>
      <button className="order-details-modal__close" type="button" aria-label="إغلاق" onClick={onClose}>
        ×
      </button>
    </header>
  )
}
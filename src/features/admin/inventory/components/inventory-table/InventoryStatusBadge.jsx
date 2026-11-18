export function InventoryStatusBadge({ status }) {
  return (
    <span className={`status-badge-pill ${status === 'متوفر'
      ? 'badge-available'
      : status === 'مخزون منخفض'
        ? 'badge-low-stock'
        : 'badge-out-of-stock'
      }`}>
      {status}
    </span>
  )
}

export function ProductStatusMessage({ message }) {
  if (!message) return null

  return (
    <div className="product-status-message" role="status" aria-live="polite">
      <span className="material-symbols-outlined" aria-hidden="true">info</span>
      <p>{message}</p>
    </div>
  )
}

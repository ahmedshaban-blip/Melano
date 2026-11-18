export function Icon({ children, className = '' }) {
  return (
    <span className={`material-symbols-outlined payment-icon ${className}`} aria-hidden="true">
      {children}
    </span>
  )
}

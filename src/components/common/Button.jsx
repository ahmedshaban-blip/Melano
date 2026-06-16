export function PrimaryButton({ children, type = 'button' }) {
  return (
    <button className="button button--primary" type={type}>
      {children}
    </button>
  )
}

export function SecondaryButton({ children, type = 'button' }) {
  return (
    <button className="button button--secondary" type={type}>
      {children}
    </button>
  )
}

export function GhostButton({ children, type = 'button' }) {
  return (
    <button className="button button--ghost" type={type}>
      {children}
    </button>
  )
}

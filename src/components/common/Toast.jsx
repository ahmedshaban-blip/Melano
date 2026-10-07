export function Toast({ type = 'success', message }) {
  if (!message) return null

  const isError = type === 'error'

  return (
    <div className={`melano-toast${isError ? ' melano-toast--error' : ''}`} role="alert">
      <span className="material-symbols-outlined melano-toast__icon">
        {isError ? 'error' : 'check_circle'}
      </span>
      <span className="melano-toast__text">{message}</span>
    </div>
  )
}

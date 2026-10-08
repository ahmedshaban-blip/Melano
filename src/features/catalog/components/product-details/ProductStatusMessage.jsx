export function ProductStatusMessage({ message }) {
  if (!message) return null

  return (
    <div style={{
      padding: '1rem',
      marginBottom: '1.5rem',
      backgroundColor: 'var(--color-surface-container-low)',
      borderRight: '4px solid var(--color-primary)',
      color: 'var(--color-on-surface)',
      fontSize: 'var(--font-size-body-md)',
      borderRadius: 'var(--radius-sm)'
    }}>
      {message}
    </div>
  )
}

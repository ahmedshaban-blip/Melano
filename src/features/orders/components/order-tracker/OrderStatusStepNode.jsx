export function OrderStatusStepNode({ step, idx, currentStepIndex }) {
  const isReached = idx <= currentStepIndex
  const isCurrent = idx === currentStepIndex
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '0.5rem',
        zIndex: 3,
        position: 'relative',
        flex: 1,
      }}
    >
      <div
        style={{
          width: '40px',
          height: '40px',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: isReached ? 'var(--color-primary)' : 'var(--color-surface)',
          border: isReached
            ? '2px solid var(--color-primary)'
            : '2px solid var(--color-outline-variant)',
          color: isReached ? '#ffffff' : 'var(--color-on-surface-variant)',
          boxShadow: isCurrent ? '0 0 0 4px rgba(210, 121, 175, 0.28)' : 'none',
          transition: 'all 0.3s ease',
        }}
      >
        <span className="material-symbols-outlined" style={{ fontSize: '1.25rem' }}>
          {step.icon}
        </span>
      </div>
      <span
        style={{
          fontSize: 'var(--font-size-body-sm)',
          fontWeight: isCurrent ? '700' : isReached ? '600' : '400',
          color: isReached ? 'var(--color-on-surface)' : 'var(--color-on-surface-variant)',
          textAlign: 'center',
        }}
      >
        {step.label}
      </span>
    </div>
  )
}

export function BrokenImageCardStatusBadge({ stateCopy, position, total }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
      <span
        role="status"
        style={{
          background: stateCopy.bg,
          color: stateCopy.color,
          padding: '4px 12px',
          borderRadius: '999px',
          fontSize: '0.85rem',
          fontWeight: 600,
        }}
      >
        {stateCopy.label}
      </span>
      {total > 1 ? (
        <span className="text-on-surface-variant font-label-md" aria-live="polite">
          {position + 1} من {total}
        </span>
      ) : null}
    </div>
  )
}

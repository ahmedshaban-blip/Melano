export function ClientAvatarCard({ name }) {
  return (
    <div style={{ display: 'flex', gap: '16px', alignItems: 'center', marginBottom: '24px', backgroundColor: 'var(--color-surface-container-low)', padding: '16px', borderRadius: 'var(--radius-lg)' }}>
      <div
        style={{
          width: '56px',
          height: '56px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, var(--pink-500, #d279af) 0%, var(--pink-700, #b04b86) 100%)',
          color: '#ffffff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontWeight: 'bold',
          fontSize: '22px',
          boxShadow: '0 4px 12px rgba(210, 121, 175, 0.28)',
          flexShrink: 0
        }}
      >
        {name[0]?.toUpperCase() || 'C'}
      </div>
      <div>
        <h4 style={{ fontSize: '18px', fontWeight: 'bold', margin: '0 0 4px 0', color: 'var(--color-primary)' }}>{name}</h4>
        <span className="stock-status-badge status-available" style={{ fontSize: '11px' }}>عميل نشط</span>
      </div>
    </div>
  )
}

export function ClientProfileSummary({ client }) {
  return (
    <div style={{ textAlign: 'center', marginBottom: '24px' }}>
      <div className={`profile-avatar ${client.avatarClass}`} style={{
        width: '64px', height: '64px', borderRadius: '50%',
        margin: '0 auto 12px auto', display: 'flex', alignItems: 'center',
        justifyContent: 'center', fontSize: '24px', fontWeight: 'bold'
      }}>
        {client.avatar}
      </div>
      <h4 style={{ margin: '0 0 4px 0', fontSize: '18px', fontWeight: 'bold' }}>{client.name}</h4>
      <p style={{ margin: 0, color: 'var(--color-on-surface-variant)', fontSize: '13px' }}>{client.email}</p>
    </div>
  )
}

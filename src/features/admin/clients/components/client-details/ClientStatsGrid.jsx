export function ClientStatsGrid({ client, formatSpent }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', margin: '20px 0' }}>
      <div style={{ padding: '12px', backgroundColor: 'var(--color-surface-container-low)', borderRadius: '8px', textAlign: 'center' }}>
        <span style={{ fontSize: '12px', color: 'var(--color-on-surface-variant)', display: 'block' }}>إجمالي الطلبات</span>
        <span style={{ fontSize: '18px', fontWeight: 'bold', color: 'var(--color-primary)' }}>{client.orders} طلبات</span>
      </div>
      <div style={{ padding: '12px', backgroundColor: 'var(--color-surface-container-low)', borderRadius: '8px', textAlign: 'center' }}>
        <span style={{ fontSize: '12px', color: 'var(--color-on-surface-variant)', display: 'block' }}>إجمالي الإنفاق</span>
        <span style={{ fontSize: '18px', fontWeight: 'bold', color: 'var(--color-primary)' }}>{formatSpent(client.spentRaw)}</span>
      </div>
    </div>
  )
}

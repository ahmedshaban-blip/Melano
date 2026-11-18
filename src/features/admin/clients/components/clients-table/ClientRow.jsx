export function ClientRow({ client, formatSpent, onOpenDetails, onDeleteClient }) {
  return (
    <tr>
      <td data-label="__identity">
        <div className="product-info-cell">
          <div className={`profile-avatar ${client.avatarClass}`} style={{
            width: '36px', height: '36px', borderRadius: '50%',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontWeight: 'bold', fontSize: '14px', flexShrink: 0
          }}>
            {client.avatar}
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <p className="product-name-txt" style={{ margin: 0, fontWeight: '600' }}>{client.name}</p>
              {client.role === 'admin' && (
                <span style={{
                  fontSize: '10px', backgroundColor: 'var(--color-primary-container)',
                  color: 'var(--color-on-primary-container)', padding: '1px 6px',
                  borderRadius: '4px', fontWeight: 'bold'
                }}>
                  مسؤول
                </span>
              )}
            </div>
            <span className="text-on-surface-variant font-body-md" style={{ fontSize: '12px' }}>{client.email}</span>
          </div>
        </div>
      </td>
      <td data-label="الهاتف" dir="ltr" style={{ textAlign: 'right' }}>{client.phone}</td>
      <td data-label="عدد الطلبات" style={{ fontWeight: '600' }}>{client.orders} طلبات</td>
      <td data-label="إجمالي الإنفاق" style={{ fontWeight: '600', color: 'var(--color-primary)' }}>{formatSpent(client.spentRaw)}</td>
      <td data-label="الحالة">
        <span className={`status-badge-pill ${client.status === 'نشط' ? 'badge-available' : 'badge-out-of-stock'}`}>
          {client.status}
        </span>
      </td>
      <td data-label="__actions">
        <div className="action-icons-wrapper">
          <button className="edit-btn" title="عرض التفاصيل" onClick={() => onOpenDetails(client)}>
            <span className="material-symbols-outlined">visibility</span>
          </button>
          <button className="delete-btn" title="حذف الحساب" onClick={() => onDeleteClient(client.id, client.name)}>
            <span className="material-symbols-outlined">delete</span>
          </button>
        </div>
      </td>
    </tr>
  )
}

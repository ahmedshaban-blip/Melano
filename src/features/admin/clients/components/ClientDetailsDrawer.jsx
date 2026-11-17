function renderClientAddress(addressJson) {
  if (!addressJson) {
    return <p style={{ margin: '4px 0', color: 'var(--color-on-surface-variant)' }}>لا يوجد عنوان مسجل</p>
  }

  const trimmed = addressJson.trim()
  if (!trimmed.startsWith('[') && !trimmed.startsWith('{')) {
    return <p style={{ margin: '4px 0' }}>{addressJson}</p>
  }

  try {
    const parsed = JSON.parse(trimmed)
    const addresses = Array.isArray(parsed) ? parsed : [parsed]

    if (addresses.length === 0) {
      return <p style={{ margin: '4px 0', color: 'var(--color-on-surface-variant)' }}>لا يوجد عنوان مسجل</p>
    }

    const defaultAddr = addresses.find(addr => addr.isDefault) || addresses[0]

    return (
      <div style={{
        marginTop: '6px',
        padding: '12px',
        background: 'var(--color-surface-container-low, #fffbfc)',
        borderRadius: '8px',
        border: '1px solid rgba(210, 121, 175, 0.2)',
        fontSize: '13px',
        lineHeight: '1.6'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
          <span className="material-symbols-outlined" style={{ fontSize: '18px', color: 'var(--color-primary, #d279af)' }}>
            {defaultAddr.title === 'المنزل' ? 'home' : defaultAddr.title === 'العمل' ? 'work' : 'location_on'}
          </span>
          <span style={{ fontWeight: 'bold', color: 'var(--color-primary, #d279af)' }}>
            {defaultAddr.title || 'العنوان'}
          </span>
          {defaultAddr.isDefault && (
            <span style={{
              fontSize: '10px',
              background: 'rgba(210, 121, 175, 0.08)',
              color: 'var(--color-primary, #d279af)',
              padding: '1px 6px',
              borderRadius: '4px',
              fontWeight: 'bold',
              marginInlineStart: 'auto'
            }}>
              الافتراضي
            </span>
          )}
        </div>
        <p style={{ margin: '2px 0' }}><strong>الاسم:</strong> {defaultAddr.recipient}</p>
        <p style={{ margin: '2px 0' }}><strong>الشارع:</strong> {defaultAddr.street}</p>
        <p style={{ margin: '2px 0' }}><strong>المدينة:</strong> {defaultAddr.city}</p>
        {defaultAddr.phone && (
          <p style={{ margin: '2px 0' }} dir="ltr"><strong>الهاتف:</strong> {defaultAddr.phone}</p>
        )}
      </div>
    )
  } catch {
    return <p style={{ margin: '4px 0' }}>{addressJson}</p>
  }
}

export function ClientDetailsDrawer({
  isDetailsOpen,
  setIsDetailsOpen,
  selectedClient,
  formatSpent,
  onDeleteClient,
}) {
  if (!selectedClient) return null

  return (
    <>
      <div className={`product-drawer-overlay ${isDetailsOpen ? 'show' : ''}`} onClick={() => setIsDetailsOpen(false)}></div>
      <div className={`product-drawer-container ${isDetailsOpen ? 'show' : ''}`} style={{ maxWidth: '440px' }}>
        <div className="drawer-header">
          <h3>ملف العميل</h3>
          <button className="close-btn" onClick={() => setIsDetailsOpen(false)}>
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>
        <div className="drawer-body">
          <div style={{ textAlign: 'center', marginBottom: '24px' }}>
            <div className={`profile-avatar ${selectedClient.avatarClass}`} style={{
              width: '64px', height: '64px', borderRadius: '50%',
              margin: '0 auto 12px auto', display: 'flex', alignItems: 'center',
              justifyContent: 'center', fontSize: '24px', fontWeight: 'bold'
            }}>
              {selectedClient.avatar}
            </div>
            <h4 style={{ margin: '0 0 4px 0', fontSize: '18px', fontWeight: 'bold' }}>{selectedClient.name}</h4>
            <p style={{ margin: 0, color: 'var(--color-on-surface-variant)', fontSize: '13px' }}>{selectedClient.email}</p>
          </div>

          <div className="drawer-detail-section">
            <div className="drawer-detail-row">
              <span className="detail-label">الهاتف</span>
              <span className="detail-val" dir="ltr">{selectedClient.phone}</span>
            </div>
            <div className="drawer-detail-row">
              <span className="detail-label">تاريخ التسجيل</span>
              <span className="detail-val">{selectedClient.joinDate}</span>
            </div>
            <div className="drawer-detail-row">
              <span className="detail-label">الحالة</span>
              <span className={`status-badge-pill ${selectedClient.status === 'نشط' ? 'badge-available' : 'badge-out-of-stock'}`}>
                {selectedClient.status}
              </span>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', margin: '20px 0' }}>
            <div style={{ padding: '12px', backgroundColor: 'var(--color-surface-container-low)', borderRadius: '8px', textAlign: 'center' }}>
              <span style={{ fontSize: '12px', color: 'var(--color-on-surface-variant)', display: 'block' }}>إجمالي الطلبات</span>
              <span style={{ fontSize: '18px', fontWeight: 'bold', color: 'var(--color-primary)' }}>{selectedClient.orders} طلبات</span>
            </div>
            <div style={{ padding: '12px', backgroundColor: 'var(--color-surface-container-low)', borderRadius: '8px', textAlign: 'center' }}>
              <span style={{ fontSize: '12px', color: 'var(--color-on-surface-variant)', display: 'block' }}>إجمالي الإنفاق</span>
              <span style={{ fontSize: '18px', fontWeight: 'bold', color: 'var(--color-primary)' }}>{formatSpent(selectedClient.spentRaw)}</span>
            </div>
          </div>

          <div>
            <h5 style={{ fontSize: '14px', fontWeight: 'bold', marginBottom: '8px' }}>العنوان المسجل</h5>
            {renderClientAddress(selectedClient.address)}
          </div>
        </div>

        <div className="drawer-footer">
          <button
            className="delete-btn"
            style={{ width: '100%', padding: '12px', borderRadius: '8px', justifyContent: 'center' }}
            onClick={() => onDeleteClient(selectedClient.id, selectedClient.name)}
          >
            <span className="material-symbols-outlined">delete</span>
            حذف العميل نهائياً
          </button>
        </div>
      </div>
    </>
  )
}

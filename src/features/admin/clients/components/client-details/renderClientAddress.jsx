export function renderClientAddress(addressJson) {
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

const ROW_STYLE = { padding: '10px 0', borderBottom: '1px solid rgba(0,0,0,0.05)' }

export function ClientContactDetails({ phone, email, address }) {
  return (
    <div className="drawer-detail-section" style={{ marginBottom: '24px' }}>
      <div className="drawer-detail-row" style={ROW_STYLE}>
        <span className="detail-label">رقم الهاتف:</span>
        <span className="detail-val highlight-val" dir="ltr">{phone || 'غير مسجل'}</span>
      </div>
      <div className="drawer-detail-row" style={ROW_STYLE}>
        <span className="detail-label">البريد الإلكتروني:</span>
        <span className="detail-val" dir="ltr">{email}</span>
      </div>
      <div className="drawer-detail-row" style={ROW_STYLE}>
        <span className="detail-label">العنوان المفضل:</span>
        <span className="detail-val">{address}</span>
      </div>
    </div>
  )
}

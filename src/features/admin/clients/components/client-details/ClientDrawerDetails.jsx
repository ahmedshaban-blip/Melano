export function ClientDrawerDetails({ client }) {
  return (
    <div className="drawer-detail-section">
      <div className="drawer-detail-row">
        <span className="detail-label">الهاتف</span>
        <span className="detail-val" dir="ltr">{client.phone}</span>
      </div>
      <div className="drawer-detail-row">
        <span className="detail-label">تاريخ التسجيل</span>
        <span className="detail-val">{client.joinDate}</span>
      </div>
      <div className="drawer-detail-row">
        <span className="detail-label">الحالة</span>
        <span className={`status-badge-pill ${client.status === 'نشط' ? 'badge-available' : 'badge-out-of-stock'}`}>
          {client.status}
        </span>
      </div>
    </div>
  )
}

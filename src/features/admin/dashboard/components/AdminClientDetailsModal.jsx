import { getWhatsAppUrl } from '../../../../shared/utils/whatsappTemplates.js'

export function AdminClientDetailsModal({
  client,
  onClose,
}) {
  if (!client) return null

  const name = client.full_name || client.name || 'عميل ميلانو'
  const phone = client.phone || ''
  const email = client.email || 'غير مسجل'
  const address = client.address || 'القاهرة، مصر'
  const whatsappUrl = getWhatsAppUrl({ phone, customerName: name })

  return (
    <>
      <div
        className={`product-drawer-overlay ${client ? 'show' : ''}`}
        onClick={onClose}
      ></div>
      <div
        className={`product-drawer-container ${client ? 'show' : ''}`}
        style={{ maxWidth: '480px' }}
      >
        <div className="drawer-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <h3 style={{ margin: 0 }}>تفاصيل بيانات العميل</h3>
            <p style={{ margin: '4px 0 0 0', fontSize: '11px', color: 'var(--color-outline)' }}>ملف العميل والتواصل المباشر</p>
          </div>
          <button className="close-btn" onClick={onClose}>
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <div className="drawer-body" style={{ direction: 'rtl' }}>
          {/* Customer Avatar Card */}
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

          <div className="drawer-detail-section" style={{ marginBottom: '24px' }}>
            <div className="drawer-detail-row" style={{ padding: '10px 0', borderBottom: '1px solid rgba(0,0,0,0.05)' }}>
              <span className="detail-label">رقم الهاتف:</span>
              <span className="detail-val highlight-val" dir="ltr">{phone || 'غير مسجل'}</span>
            </div>
            <div className="drawer-detail-row" style={{ padding: '10px 0', borderBottom: '1px solid rgba(0,0,0,0.05)' }}>
              <span className="detail-label">البريد الإلكتروني:</span>
              <span className="detail-val" dir="ltr">{email}</span>
            </div>
            <div className="drawer-detail-row" style={{ padding: '10px 0', borderBottom: '1px solid rgba(0,0,0,0.05)' }}>
              <span className="detail-label">العنوان المفضل:</span>
              <span className="detail-val">{address}</span>
            </div>
          </div>

          <div className="drawer-totals-block">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="submit-btn"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                backgroundColor: '#25D366',
                color: '#ffffff',
                textDecoration: 'none',
                borderRadius: '24px',
                padding: '12px',
                fontWeight: 'bold',
                fontSize: '14px',
                boxShadow: '0 4px 12px rgba(37, 211, 102, 0.3)'
              }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>chat</span>
              تواصل عبر WhatsApp مع العميل
            </a>
          </div>
        </div>

        <div className="drawer-footer" style={{ borderTop: '1px solid rgba(210, 121, 175, 0.25)' }}>
          <button className="cancel-btn" onClick={onClose} style={{ width: '100%' }}>
            إغلاق
          </button>
        </div>
      </div>
    </>
  )
}

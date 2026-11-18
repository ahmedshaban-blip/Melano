import { getWhatsAppUrl } from '../../../../shared/utils/whatsappTemplates.js'
import { ClientAvatarCard } from './client-details/ClientAvatarCard.jsx'
import { ClientContactDetails } from './client-details/ClientContactDetails.jsx'
import { ClientWhatsAppButton } from './client-details/ClientWhatsAppButton.jsx'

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
          <ClientAvatarCard name={name} />
          <ClientContactDetails phone={phone} email={email} address={address} />
          <div className="drawer-totals-block">
            <ClientWhatsAppButton whatsappUrl={whatsappUrl} />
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

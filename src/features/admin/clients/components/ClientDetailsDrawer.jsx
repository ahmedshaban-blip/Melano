import { ClientProfileSummary } from './client-details/ClientProfileSummary.jsx'
import { ClientDrawerDetails } from './client-details/ClientDrawerDetails.jsx'
import { ClientStatsGrid } from './client-details/ClientStatsGrid.jsx'
import { ClientAddressSection } from './client-details/ClientAddressSection.jsx'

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
          <ClientProfileSummary client={selectedClient} />
          <ClientDrawerDetails client={selectedClient} />
          <ClientStatsGrid client={selectedClient} formatSpent={formatSpent} />
          <ClientAddressSection address={selectedClient.address} />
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

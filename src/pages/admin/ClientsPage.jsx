import { AdminLayout } from '../../components/layout/AdminLayout.jsx'
import { useClientsData } from './clients/hooks/useClientsData.js'
import { ClientsMetrics } from './clients/components/ClientsMetrics.jsx'
import { ClientsTable } from './clients/components/ClientsTable.jsx'
import { AddClientModal } from './clients/components/AddClientModal.jsx'
import { ClientDetailsDrawer } from './clients/components/ClientDetailsDrawer.jsx'

export default function ClientsPage() {
  const {
    loading,
    error,
    searchTerm,
    setSearchTerm,
    isAddOpen,
    setIsAddOpen,
    selectedClient,
    isDetailsOpen,
    setIsDetailsOpen,
    isSubmitting,
    formData,
    totalClients,
    activeClients,
    newClients,
    vipClients,
    filteredClients,
    handleDeleteClient,
    handleInputChange,
    handleAddSubmit,
    openDetails,
    formatSpent,
    page,
    setPage,
    pageSize,
    hasMore,
  } = useClientsData()

  return (
    <AdminLayout>
      <header className="dashboard-header">
        <div>
          <h2 className="font-headline-md text-headline-md text-primary tracking-tight">إدارة العملاء</h2>
          <p className="text-on-surface-variant font-body-md" style={{ marginTop: '4px' }}>
            المسؤول &gt; <span style={{ color: 'var(--color-primary)', fontWeight: '600' }}>العملاء</span>
          </p>
        </div>
        <div className="header-actions">
          <div className="search-input-wrapper">
            <span className="material-symbols-outlined search-icon">search</span>
            <input
              className="search-input"
              placeholder="البحث باسم العميل أو الإيميل..."
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button className="add-product-btn" onClick={() => setIsAddOpen(true)}>
            <span className="material-symbols-outlined">person_add</span>
            إضافة عميل / مسؤول
          </button>
        </div>
      </header>

      {error ? (
        <div className="luxury-dashboard-card" style={{ marginBottom: '24px', color: 'var(--color-error)', padding: '16px' }}>
          {error}
        </div>
      ) : null}

      <ClientsMetrics
        loading={loading}
        totalClients={totalClients}
        activeClients={activeClients}
        newClients={newClients}
        vipClients={vipClients}
      />

      <ClientsTable
        loading={loading}
        filteredClients={filteredClients}
        totalClients={totalClients}
        formatSpent={formatSpent}
        onOpenDetails={openDetails}
        onDeleteClient={handleDeleteClient}
        page={page}
        pageSize={pageSize}
        hasMore={hasMore}
        onPageChange={setPage}
      />

      <AddClientModal
        isAddOpen={isAddOpen}
        setIsAddOpen={setIsAddOpen}
        formData={formData}
        handleInputChange={handleInputChange}
        handleAddSubmit={handleAddSubmit}
        isSubmitting={isSubmitting}
      />

      <ClientDetailsDrawer
        isDetailsOpen={isDetailsOpen}
        setIsDetailsOpen={setIsDetailsOpen}
        selectedClient={selectedClient}
        formatSpent={formatSpent}
        onDeleteClient={handleDeleteClient}
      />
    </AdminLayout>
  )
}

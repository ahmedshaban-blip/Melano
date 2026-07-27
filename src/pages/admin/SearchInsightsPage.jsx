import { AdminLayout } from '../../components/layout/AdminLayout.jsx'
import { useSearchInsightsData } from './insights/hooks/useSearchInsightsData.js'
import { SearchInsightsTab } from './insights/components/SearchInsightsTab.jsx'
import { AvailabilityRequestsTab } from './insights/components/AvailabilityRequestsTab.jsx'
import { AvailabilityModal } from './insights/components/AvailabilityModal.jsx'

export default function SearchInsightsPage() {
  const {
    insights,
    isLoading,
    errorMessage,
    period,
    setPeriod,
    queryFilter,
    setQueryFilter,
    statusFilter,
    setStatusFilter,
    sortBy,
    setSortBy,
    activeTab,
    requests,
    requestStatus,
    setRequestStatus,
    requestError,
    products,
    linkedProductIds,
    setLinkedProductIds,
    modalData,
    setModalData,
    modalProductSearch,
    setModalProductSearch,
    tableProductSearches,
    setTableProductSearches,
    copiedRequestId,
    toastMessage,
    handleCopyPhone,
    openUpdateModal,
    handleModalSubmit,
    selectTab,
    filteredQueries,
  } = useSearchInsightsData()

  return (
    <AdminLayout title="بحث العملاء">
      <header className="dashboard-header">
        <div>
          <h2>بحث العملاء</h2>
          <p>راجعي الاستعلامات التي يستخدمها العملاء، وركزي على المنتجات أو الكلمات التي لا تعطي نتائج.</p>
        </div>
      </header>

      <div className="search-insights-tabs" role="tablist" aria-label="أقسام بحث العملاء">
        <button type="button" className={activeTab === 'insights' ? 'active' : ''} onClick={() => selectTab('insights')}>تحليلات البحث</button>
        <button type="button" className={activeTab === 'requests' ? 'active' : ''} onClick={() => selectTab('requests')}>طلبات الإبلاغ عند التوفر</button>
      </div>

      {activeTab === 'insights' ? (
        <SearchInsightsTab
          insights={insights}
          isLoading={isLoading}
          errorMessage={errorMessage}
          period={period}
          setPeriod={setPeriod}
          queryFilter={queryFilter}
          setQueryFilter={setQueryFilter}
          statusFilter={statusFilter}
          setStatusFilter={setStatusFilter}
          sortBy={sortBy}
          setSortBy={setSortBy}
          filteredQueries={filteredQueries}
        />
      ) : (
        <AvailabilityRequestsTab
          requestStatus={requestStatus}
          setRequestStatus={setRequestStatus}
          requestError={requestError}
          requests={requests}
          copiedRequestId={copiedRequestId}
          handleCopyPhone={handleCopyPhone}
          tableProductSearches={tableProductSearches}
          setTableProductSearches={setTableProductSearches}
          linkedProductIds={linkedProductIds}
          setLinkedProductIds={setLinkedProductIds}
          products={products}
          openUpdateModal={openUpdateModal}
        />
      )}

      <AvailabilityModal
        modalData={modalData}
        setModalData={setModalData}
        handleModalSubmit={handleModalSubmit}
        modalProductSearch={modalProductSearch}
        setModalProductSearch={setModalProductSearch}
        products={products}
      />

      {toastMessage && (
        <div className="admin-toast-notification" role="status" aria-live="polite">
          <span className="material-symbols-outlined" style={{ color: '#059669', fontSize: '1.25rem' }} aria-hidden="true">check_circle</span>
          <span>{toastMessage}</span>
        </div>
      )}
    </AdminLayout>
  )
}

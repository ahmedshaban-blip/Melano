import { AdminLayout } from '../../components/layout/AdminLayout.jsx'
import { useOrdersData } from './orders/hooks/useOrdersData.js'
import { OrdersMetrics } from './orders/components/OrdersMetrics.jsx'
import { OrdersTable } from './orders/components/OrdersTable.jsx'
import { OrderDrawerModal } from './orders/components/OrderDrawerModal.jsx'

export default function OrdersPage() {
  const {
    searchTerm,
    setSearchTerm,
    statusFilter,
    setStatusFilter,
    selectedOrder,
    isDrawerOpen,
    setIsDrawerOpen,
    isLoading,
    errorMessage,
    isExporting,
    totalOrders,
    newOrders,
    processingOrders,
    pendingOrders,
    shippedOrders,
    deliveredOrders,
    completedOrders,
    cancelledOrders,
    filteredOrders,
    statusChanged,
    handleExport,
    rowClicked,
    page,
    setPage,
    pageSize,
    hasMore,
  } = useOrdersData()

  return (
    <AdminLayout>
      <header className="dashboard-header">
        <div>
          <h2 className="font-headline-md text-headline-md text-primary tracking-tight">إدارة الطلبات</h2>
          <p className="text-on-surface-variant font-body-md" style={{ marginTop: '4px' }}>
            المسؤول &gt; <span style={{ color: 'var(--color-primary)', fontWeight: '600' }}>الطلبات</span>
          </p>
        </div>
        <div className="header-actions">
          <div className="search-input-wrapper">
            <span className="material-symbols-outlined search-icon">search</span>
            <input
              className="search-input"
              placeholder="البحث في الطلبات..."
              type="text"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>
          <button className="export-btn" onClick={handleExport} disabled={isExporting}>
            <span className="material-symbols-outlined" style={{ verticalAlign: 'middle', marginLeft: '6px' }}>download</span>
            {isExporting ? 'جاري التصدير...' : 'تصدير Excel'}
          </button>
        </div>
      </header>

      {errorMessage ? (
        <div className="luxury-dashboard-card" style={{ marginBottom: '24px', color: 'var(--color-error)', padding: '16px' }}>
          {errorMessage}
        </div>
      ) : null}

      <OrdersMetrics
        isLoading={isLoading}
        totalOrders={totalOrders}
        newOrders={newOrders}
        processingOrders={processingOrders}
        pendingOrders={pendingOrders}
        shippedOrders={shippedOrders}
        deliveredOrders={deliveredOrders}
        completedOrders={completedOrders}
        cancelledOrders={cancelledOrders}
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
      />

      <OrdersTable
        isLoading={isLoading}
        filteredOrders={filteredOrders}
        totalOrders={totalOrders}
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
        statusChanged={statusChanged}
        onRowClicked={rowClicked}
        page={page}
        pageSize={pageSize}
        hasMore={hasMore}
        onPageChange={setPage}
      />

      <OrderDrawerModal
        isDrawerOpen={isDrawerOpen}
        setIsDrawerOpen={setIsDrawerOpen}
        selectedOrder={selectedOrder}
      />
    </AdminLayout>
  )
}

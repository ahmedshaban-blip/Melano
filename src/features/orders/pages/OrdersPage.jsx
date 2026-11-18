import { useOrdersData } from '../hooks/useOrdersData.js'
import { OrdersMetrics } from '../components/OrdersMetrics.jsx'
import { OrdersTable } from '../components/OrdersTable.jsx'
import { OrderDrawerModal } from '../components/OrderDrawerModal.jsx'
import { OrdersPageHeader } from './orders-page/OrdersPageHeader.jsx'
import { OrdersErrorBanner } from './orders-page/OrdersErrorBanner.jsx'

export default function OrdersPage() {
  const ordersData = useOrdersData()

  return (
    <>
      <OrdersPageHeader
        searchTerm={ordersData.searchTerm}
        setSearchTerm={ordersData.setSearchTerm}
        handleExport={ordersData.handleExport}
        isExporting={ordersData.isExporting}
      />

      {ordersData.errorMessage ? (
        <OrdersErrorBanner errorMessage={ordersData.errorMessage} />
      ) : null}

      <OrdersMetrics
        isLoading={ordersData.isLoading}
        totalOrders={ordersData.totalOrders}
        newOrders={ordersData.newOrders}
        processingOrders={ordersData.processingOrders}
        pendingOrders={ordersData.pendingOrders}
        shippedOrders={ordersData.shippedOrders}
        deliveredOrders={ordersData.deliveredOrders}
        completedOrders={ordersData.completedOrders}
        cancelledOrders={ordersData.cancelledOrders}
        statusFilter={ordersData.statusFilter}
        setStatusFilter={ordersData.setStatusFilter}
      />

      <OrdersTable
        isLoading={ordersData.isLoading}
        filteredOrders={ordersData.filteredOrders}
        totalOrders={ordersData.totalOrders}
        statusFilter={ordersData.statusFilter}
        setStatusFilter={ordersData.setStatusFilter}
        statusChanged={ordersData.statusChanged}
        onRowClicked={ordersData.rowClicked}
        page={ordersData.page}
        pageSize={ordersData.pageSize}
        hasMore={ordersData.hasMore}
        onPageChange={ordersData.setPage}
      />

      <OrderDrawerModal
        isDrawerOpen={ordersData.isDrawerOpen}
        setIsDrawerOpen={ordersData.setIsDrawerOpen}
        selectedOrder={ordersData.selectedOrder}
      />
    </>
  )
}

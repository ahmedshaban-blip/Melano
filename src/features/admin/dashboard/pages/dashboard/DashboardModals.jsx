import { RestockModal } from '../../components/RestockModal.jsx'
import { AdminActivityDrawer } from '../../components/AdminActivityDrawer.jsx'
import { AdminClientDetailsModal } from '../../components/AdminClientDetailsModal.jsx'
import { AdminOrderDetailsModal } from '../../../../orders/index.js'

export function DashboardModals({
  dashboard,
  realtime,
  activityOrder,
  unifiedClick,
  isActivityDrawerOpen,
  onCloseActivityDrawer,
  activityFilter,
  setActivityFilter,
}) {
  return (
    <>
      <RestockModal
        product={dashboard.selectedRestockProduct}
        restockAmount={dashboard.restockAmount}
        setRestockAmount={dashboard.setRestockAmount}
        isUpdatingStock={dashboard.isUpdatingStock}
        stockError={dashboard.stockError}
        onClose={() => dashboard.setSelectedRestockProduct(null)}
        onSaveStock={dashboard.handleSaveStock}
      />

      <AdminActivityDrawer
        isOpen={isActivityDrawerOpen}
        onClose={onCloseActivityDrawer}
        allActivities={realtime.realtimeNotifications}
        activityFilter={activityFilter}
        setActivityFilter={setActivityFilter}
        unreadCount={realtime.unreadCount}
        markAllAsRead={realtime.markAllAsRead}
        onActivityClick={unifiedClick.handleUnifiedActivityClick}
      />

      <AdminOrderDetailsModal
        order={activityOrder.selectedActivityOrder}
        isLoading={activityOrder.isOrderModalLoading}
        error={activityOrder.orderModalError}
        isUpdatingStatus={activityOrder.isUpdatingModalOrderStatus}
        onClose={() => activityOrder.setSelectedActivityOrder(null)}
        onStatusChange={activityOrder.handleModalStatusChanged}
      />

      <AdminClientDetailsModal
        client={unifiedClick.selectedClientModal}
        onClose={() => unifiedClick.setSelectedClientModal(null)}
      />
    </>
  )
}

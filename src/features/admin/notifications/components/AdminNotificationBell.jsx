import { useStockNotifications } from './notification-bell/useStockNotifications.js'
import { NotificationBellButton } from './notification-bell/NotificationBellButton.jsx'
import { NotificationDropdown } from './notification-bell/NotificationDropdown.jsx'

export function AdminNotificationBell({ onNotificationClick }) {
  const { isOpen, setIsOpen, loading, data, dropdownRef, loadNotifications } = useStockNotifications()

  const handleItemClick = (item) => {
    setIsOpen(false)
    if (onNotificationClick) {
      onNotificationClick({
        id: item.id || `stock-${item.productId}`,
        type: 'stock',
        productId: item.productId,
        entityId: item.productId,
        title: item.title,
        desc: item.message
      })
    }
  }

  return (
    <div className="admin-notification-bell-root" ref={dropdownRef} style={{ position: 'relative' }}>
      <NotificationBellButton
        isOpen={isOpen}
        setIsOpen={setIsOpen}
        loadNotifications={loadNotifications}
        totalAlerts={data.totalAlerts}
      />

      {isOpen && (
        <NotificationDropdown
          data={data}
          loading={loading}
          onRefresh={loadNotifications}
          onItemClick={handleItemClick}
          onClose={() => setIsOpen(false)}
        />
      )}
    </div>
  )
}

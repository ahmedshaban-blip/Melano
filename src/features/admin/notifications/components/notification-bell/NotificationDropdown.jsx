import { NotificationDropdownHeader } from './NotificationDropdownHeader.jsx'
import { NotificationItem } from './NotificationItem.jsx'
import { NotificationDropdownFooter } from './NotificationDropdownFooter.jsx'

export function NotificationDropdown({ data, loading, onRefresh, onItemClick, onClose }) {
  return (
    <div
      className="admin-notification-dropdown"
      style={{
        position: 'absolute',
        top: 'calc(100% + 8px)',
        left: 0,
        width: '340px',
        backgroundColor: 'var(--plum-900, #2b1724)',
        border: '1px solid rgba(255, 255, 255, 0.12)',
        borderRadius: '12px',
        boxShadow: '0 12px 32px rgba(0, 0, 0, 0.5)',
        zIndex: 1000,
        overflow: 'hidden',
        color: 'var(--pink-50, #fdf0f7)',
        direction: 'rtl'
      }}
    >
      {/* Header */}
      <NotificationDropdownHeader loading={loading} onRefresh={onRefresh} />

      {/* List Content */}
      <div style={{ maxHeight: '320px', overflowY: 'auto', padding: '8px 0' }}>
        {data.notifications.length === 0 ? (
          <div style={{ padding: '24px 16px', textAlign: 'center', color: 'rgba(255,255,255,0.6)', fontSize: '13px' }}>
            <span className="material-symbols-outlined" style={{ fontSize: '32px', color: 'var(--color-success, #1e7e34)', display: 'block', marginBottom: '8px' }}>check_circle</span>
            جميع المنتجات في مستويات آمنة بالمخزون!
          </div>
        ) : (
          data.notifications.map((item) => (
            <NotificationItem key={item.id} item={item} onClick={onItemClick} />
          ))
        )}
      </div>

      {/* Footer Link */}
      <NotificationDropdownFooter onClose={onClose} />
    </div>
  )
}

import { useReducer } from 'react'
import { useNavigate } from 'react-router-dom'
import { getNotificationPermissionStatus, requestBrowserNotificationPermission } from '../../notifications/index.js'
import { filterActivities } from './activity-drawer/activityDrawerHelpers.js'
import { NotificationPermissionBanner } from './activity-drawer/NotificationPermissionBanner.jsx'
import { ActivityFilterBar } from './activity-drawer/ActivityFilterBar.jsx'
import { ActivityActionRow } from './activity-drawer/ActivityActionRow.jsx'
import { ActivityFeedList } from './activity-drawer/ActivityFeedList.jsx'
import { ActivityDrawerHeader } from './activity-drawer/ActivityDrawerHeader.jsx'

export function AdminActivityDrawer({
  isOpen,
  onClose,
  allActivities,
  activityFilter,
  setActivityFilter,
  unreadCount,
  markAllAsRead,
  onActivityClick,
}) {
  const navigate = useNavigate()
  // قراءة sync رخيصة أثناء الـ render مباشرة: أي تغيير في isOpen يعيد الـ render أصلًا،
  // فلا حاجة لـ state/effect للمزامنة — الحالة الجديدة تُقرأ طازجة في كل render.
  // Re-render trigger only for the post-request update below.
  const [, forcePermissionRefresh] = useReducer((value) => value + 1, 0)
  const permissionStatus = getNotificationPermissionStatus()

  const handleEnableNotifications = async () => {
    await requestBrowserNotificationPermission()
    forcePermissionRefresh()
  }

  const filteredActivities = filterActivities(allActivities, activityFilter)

  const handleItemClick = (event) => {
    onClose()
    if (onActivityClick) {
      onActivityClick(event)
      return
    }
    if (event.actionUrl) {
      navigate(event.actionUrl)
    }
  }

  return (
    <>
      <div
        className={`product-drawer-overlay ${isOpen ? 'show' : ''}`}
        onClick={onClose}
      ></div>
      <div
        className={`product-drawer-container ${isOpen ? 'show' : ''}`}
        style={{ maxWidth: '540px' }}
      >
        <ActivityDrawerHeader onClose={onClose} />

        <div className="drawer-body" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Browser Push Permission Banner */}
          {permissionStatus !== 'granted' && permissionStatus !== 'unsupported' && (
            <NotificationPermissionBanner onEnable={handleEnableNotifications} />
          )}

          <ActivityFilterBar
            activityFilter={activityFilter}
            setActivityFilter={setActivityFilter}
            unreadCount={unreadCount}
          />

          {filteredActivities.some(event => !event.isRead) && (
            <ActivityActionRow filteredActivities={filteredActivities} markAllAsRead={markAllAsRead} />
          )}

          <ActivityFeedList filteredActivities={filteredActivities} onItemClick={handleItemClick} />
        </div>
      </div>
    </>
  )
}

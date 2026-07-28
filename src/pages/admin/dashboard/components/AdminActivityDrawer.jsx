import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  getNotificationPermissionStatus,
  requestBrowserNotificationPermission
} from '../../../../utils/browserNotification.js'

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
  const [permissionStatus, setPermissionStatus] = useState(getNotificationPermissionStatus())

  useEffect(() => {
    setPermissionStatus(getNotificationPermissionStatus())
  }, [isOpen])

  const handleEnableNotifications = async () => {
    const status = await requestBrowserNotificationPermission()
    setPermissionStatus(status)
  }

  const filteredActivities = allActivities.filter(event => {
    if (activityFilter === 'all') return true
    if (activityFilter === 'unread') return !event.isRead
    if (activityFilter === 'orders') return event.id.startsWith('order-')
    if (activityFilter === 'stock') return event.id.startsWith('stock-')
    if (activityFilter === 'products') return event.id.startsWith('product-')
    if (activityFilter === 'customers') return event.id.startsWith('customer-')
    return true
  })

  const handleItemClick = (event) => {
    onClose()
    if (event.actionUrl) {
      navigate(event.actionUrl)
      return
    }
    if (event.id.startsWith('order-') || event.type === 'orders') {
      if (onActivityClick) {
        onActivityClick(event)
      } else {
        navigate('/admin/orders')
      }
    } else if (event.id.startsWith('stock-') || event.id.startsWith('product-')) {
      const productId = event.entityId || event.productId
      if (productId) {
        navigate(`/admin/inventory/${productId}/edit`)
      } else {
        navigate('/admin/inventory')
      }
    } else if (event.id.startsWith('customer-')) {
      navigate('/admin/clients')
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
        <div className="drawer-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <h3 style={{ margin: 0 }}>سجل الأنشطة والإشعارات</h3>
            <p style={{ margin: '4px 0 0 0', fontSize: '11px', color: 'var(--color-outline)' }}>
              إشعارات لحظية وتتبع التغييرات
            </p>
          </div>
          <button className="close-btn" onClick={onClose}>
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <div className="drawer-body" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Browser Push Permission Banner */}
          {permissionStatus !== 'granted' && permissionStatus !== 'unsupported' && (
            <div
              style={{
                backgroundColor: 'rgba(115, 92, 0, 0.08)',
                border: '1px solid rgba(115, 92, 0, 0.2)',
                borderRadius: '12px',
                padding: '12px 16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
                direction: 'rtl'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span className="material-symbols-outlined text-primary" style={{ fontSize: '22px' }}>notifications_active</span>
                <div>
                  <h4 style={{ margin: 0, fontSize: '13px', fontWeight: 'bold' }}>تفعيل إشعارات المتصفح</h4>
                  <p style={{ margin: '2px 0 0 0', fontSize: '11px', color: 'var(--color-on-surface-variant)' }}>
                    احصل على تنبيهات سطح المكتب فور وصول طلب جديد أو نفاد مخزون
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleEnableNotifications}
                style={{
                  backgroundColor: 'var(--color-primary)',
                  color: 'var(--color-on-primary)',
                  border: 'none',
                  borderRadius: '20px',
                  padding: '6px 14px',
                  fontSize: '11px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  flexShrink: 0
                }}
              >
                تفعيل الإشعارات
              </button>
            </div>
          )}

          {/* Filters */}
          <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid rgba(208, 197, 175, 0.15)', paddingBottom: '12px', direction: 'rtl', flexWrap: 'wrap' }}>
            {[
              { id: 'all', label: 'الكل' },
              { id: 'unread', label: 'غير المقروءة', badge: unreadCount },
              { id: 'orders', label: 'الطلبات' },
              { id: 'customers', label: 'العملاء' },
              { id: 'stock', label: 'المخزون' },
              { id: 'products', label: 'المنتجات' }
            ].map(f => (
              <button
                key={f.id}
                onClick={() => setActivityFilter(f.id)}
                style={{
                  padding: '6px 12px',
                  borderRadius: 'var(--radius-md)',
                  border: activityFilter === f.id ? '1px solid var(--color-primary)' : '1px solid var(--color-outline-variant)',
                  backgroundColor: activityFilter === f.id ? 'var(--color-primary)' : 'transparent',
                  color: activityFilter === f.id ? 'var(--color-on-primary)' : 'var(--color-on-surface)',
                  cursor: 'pointer',
                  fontSize: '12px',
                  fontWeight: '600',
                  transition: 'all 0.2s',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <span>{f.label}</span>
                {f.badge !== undefined && f.badge > 0 && (
                  <span style={{
                    width: '18px',
                    height: '18px',
                    borderRadius: '50%',
                    backgroundColor: activityFilter === f.id ? 'var(--color-on-primary)' : 'var(--color-primary)',
                    color: activityFilter === f.id ? 'var(--color-primary)' : 'var(--color-on-primary)',
                    fontSize: '10px',
                    fontWeight: 'bold',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    lineHeight: '1'
                  }}>
                    <span style={{ display: 'inline-block', transform: 'translateY(-0.5px)' }}>{f.badge}</span>
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Action Row */}
          {filteredActivities.some(event => !event.isRead) && (
            <div style={{ display: 'flex', justifyContent: 'flex-start', paddingBottom: '4px', direction: 'rtl' }}>
              <button
                onClick={() => {
                  const unreadIds = filteredActivities
                    .filter(event => !event.isRead)
                    .map(event => event.id)
                  markAllAsRead(unreadIds)
                }}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--color-primary)',
                  fontSize: '12px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  padding: '4px 8px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  borderRadius: 'var(--radius-sm)',
                  transition: 'background-color 0.2s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(115, 92, 0, 0.05)'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
              >
                <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>done_all</span>
                تعليم الكل كمقروء
              </button>
            </div>
          )}

          {/* Activities List */}
          <div className="timeline-feed" style={{ direction: 'rtl', overflowY: 'auto', flex: 1, paddingLeft: '8px' }}>
            {filteredActivities.length === 0 ? (
              <p className="text-on-surface-variant font-body-md" style={{ textAlign: 'center', marginTop: '32px' }}>لا توجد أنشطة مطابقة للتصفية.</p>
            ) : null}
            {filteredActivities.map((event) => {
              const isUnread = !event.isRead
              return (
                <div
                  className={`timeline-item ${event.isNew ? 'is-new' : ''}`}
                  key={event.id}
                  onClick={() => handleItemClick(event)}
                  style={{
                    marginBottom: '16px',
                    position: 'relative',
                    transition: 'all 0.2s ease',
                    cursor: 'pointer',
                    borderRadius: '14px',
                    padding: '12px 16px',
                    border: isUnread ? '1px solid rgba(212, 175, 55, 0.35)' : '1px solid rgba(0, 0, 0, 0.05)',
                    backgroundColor: isUnread ? 'rgba(212, 175, 55, 0.08)' : 'rgba(255, 255, 255, 0.03)'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-2px)'
                    e.currentTarget.style.boxShadow = '0 6px 20px rgba(0, 0, 0, 0.08)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'none'
                    e.currentTarget.style.boxShadow = 'none'
                  }}
                >
                  <div className="timeline-badge" style={{ marginTop: '6px' }}>
                    <span className={`badge-dot dot-${event.type}`} style={{
                      ...(isUnread && {
                        backgroundColor: 'var(--color-primary)',
                        boxShadow: '0 0 0 4px rgba(115, 92, 0, 0.2)'
                      })
                    }}></span>
                    <span className="line"></span>
                  </div>
                  <div className="timeline-content">
                    <div className="timeline-content__headline-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <p className="item-title" style={{ fontWeight: isUnread ? 'bold' : '600', color: isUnread ? 'var(--color-primary)' : 'var(--color-on-surface)', margin: 0 }}>
                        {event.title}
                      </p>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        {isUnread && (
                          <span style={{
                            fontSize: '10px',
                            fontWeight: 'bold',
                            backgroundColor: 'var(--color-primary)',
                            color: 'var(--color-on-primary)',
                            padding: '2px 8px',
                            borderRadius: '999px',
                            display: 'inline-block'
                          }}>
                            جديد
                          </span>
                        )}
                        <span className="material-symbols-outlined text-[16px]" style={{ color: 'var(--color-primary)', opacity: 0.8 }}>
                          open_in_new
                        </span>
                      </div>
                    </div>
                    <p className="item-desc" style={{ color: isUnread ? 'var(--color-on-surface)' : 'var(--color-on-surface-variant)', fontSize: '13px', marginTop: '4px', marginBottom: 0 }}>
                      {event.desc}
                    </p>
                    <div className="timeline-content__meta-row" style={{ display: 'flex', gap: '12px', marginTop: '6px', fontSize: '11px', color: 'var(--color-on-surface-variant)' }}>
                      <p className="item-time" style={{ margin: 0 }}>{event.time}</p>
                      {event.absoluteTime ? <p className="item-time item-time-absolute" style={{ margin: 0, opacity: 0.75 }}>{event.absoluteTime}</p> : null}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </>
  )
}

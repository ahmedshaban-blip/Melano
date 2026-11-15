import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { fetchStockNotifications } from '../services/stockNotificationService.js'
import { productImageUrlFallback } from '../../../catalog/index.js'
import { OptimizedImage } from '../../../../shared/ui/OptimizedImage.jsx'

export function AdminNotificationBell({ onNotificationClick }) {
  const [isOpen, setIsOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState({ notifications: [], totalAlerts: 0, outOfStockCount: 0, lowStockCount: 0 })
  const dropdownRef = useRef(null)

  const loadNotifications = async (showLoading = true) => {
    if (showLoading) setLoading(true)
    try {
      const result = await fetchStockNotifications()
      setData(result)
    } finally {
      if (showLoading) setLoading(false)
    }
  }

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

  useEffect(() => {
    let isMounted = true
    async function init() {
      const result = await fetchStockNotifications()
      if (isMounted) setData(result)
    }
    init()

    const interval = setInterval(() => {
      loadNotifications(false)
    }, 60000)

    return () => {
      isMounted = false
      clearInterval(interval)
    }
  }, [])

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <div className="admin-notification-bell-root" ref={dropdownRef} style={{ position: 'relative' }}>
      <button
        type="button"
        onClick={() => {
          setIsOpen(!isOpen)
          if (!isOpen) loadNotifications()
        }}
        aria-label="تنبيهات المخزون"
        style={{
          position: 'relative',
          background: 'linear-gradient(135deg, #FAF4EB 0%, #F3E8D8 100%)',
          border: '1px solid rgba(115, 92, 0, 0.22)',
          borderRadius: '50%',
          width: '42px',
          height: '42px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#735C00',
          cursor: 'pointer',
          boxShadow: '0 2px 8px rgba(115, 92, 0, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.9)',
          transition: 'all 150ms ease',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.borderColor = '#735C00'
          e.currentTarget.style.boxShadow = '0 4px 12px rgba(115, 92, 0, 0.18)'
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.borderColor = 'rgba(115, 92, 0, 0.22)'
          e.currentTarget.style.boxShadow = '0 2px 8px rgba(115, 92, 0, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.9)'
        }}
      >
        <span className="material-symbols-outlined" style={{ fontSize: '22px', fontWeight: '600' }}>notifications</span>
        {data.totalAlerts > 0 && (
          <span
            style={{
              position: 'absolute',
              top: '-3px',
              right: '-3px',
              backgroundColor: '#e11d48',
              color: '#ffffff',
              fontSize: '11px',
              fontWeight: '800',
              borderRadius: '12px',
              padding: '2px 6px',
              lineHeight: '1',
              boxShadow: '0 2px 6px rgba(225, 29, 72, 0.4)',
              border: '2px solid #ffffff'
            }}
          >
            {data.totalAlerts}
          </span>
        )}
      </button>

      {isOpen && (
        <div
          className="admin-notification-dropdown"
          style={{
            position: 'absolute',
            top: 'calc(100% + 8px)',
            left: 0,
            width: '340px',
            backgroundColor: '#1f1b24',
            border: '1px solid rgba(255, 255, 255, 0.12)',
            borderRadius: '12px',
            boxShadow: '0 12px 32px rgba(0, 0, 0, 0.5)',
            zIndex: 1000,
            overflow: 'hidden',
            color: '#f8f0f2',
            direction: 'rtl'
          }}
        >
          {/* Header */}
          <div
            style={{
              padding: '12px 16px',
              borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              backgroundColor: 'rgba(0, 0, 0, 0.2)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span className="material-symbols-outlined" style={{ color: '#d4af37', fontSize: '20px' }}>notifications_active</span>
              <span style={{ fontWeight: '700', fontSize: '14px' }}>تنبيهات المخزون</span>
            </div>
            <button
              onClick={loadNotifications}
              style={{
                background: 'none',
                border: 'none',
                color: 'rgba(255,255,255,0.6)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
              }}
              title="تحديث الإشعارات"
            >
              <span className={`material-symbols-outlined text-[16px] ${loading ? 'animate-spin' : ''}`}>refresh</span>
            </button>
          </div>

          {/* List Content */}
          <div style={{ maxHeight: '320px', overflowY: 'auto', padding: '8px 0' }}>
            {data.notifications.length === 0 ? (
              <div style={{ padding: '24px 16px', textAlign: 'center', color: 'rgba(255,255,255,0.6)', fontSize: '13px' }}>
                <span className="material-symbols-outlined" style={{ fontSize: '32px', color: '#10b981', display: 'block', marginBottom: '8px' }}>check_circle</span>
                جميع المنتجات في مستويات آمنة بالمخزون!
              </div>
            ) : (
              data.notifications.map((item) => (
                <div
                  key={item.id}
                  style={{
                    padding: '10px 16px',
                    borderBottom: '1px solid rgba(255,255,255,0.05)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    transition: 'background-color 150ms ease',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.04)')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                >
                  <OptimizedImage
                    src={item.imageUrl || productImageUrlFallback()}
                    alt={item.title}
                    width="40"
                    height="40"
                    widths={[40, 80]}
                    sizes="40px"
                    containerStyle={{ width: '40px', height: '40px', borderRadius: '8px', flexShrink: 0 }}
                    style={{ width: '100%', height: '100%', borderRadius: '8px', objectFit: 'cover' }}
                  />
                  <div style={{ flexGrow: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '2px' }}>
                      <span
                        style={{
                          display: 'inline-block',
                          width: '8px',
                          height: '8px',
                          borderRadius: '50%',
                          backgroundColor: item.severity === 'danger' ? '#ef4444' : '#f59e0b',
                        }}
                      />
                      <span style={{ fontWeight: '600', fontSize: '13px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {item.title}
                      </span>
                    </div>
                    <p style={{ margin: 0, fontSize: '11px', color: 'rgba(255,255,255,0.65)' }}>
                      {item.message}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleItemClick(item)}
                    style={{
                      padding: '4px 10px',
                      backgroundColor: 'rgba(212, 175, 55, 0.15)',
                      color: '#d4af37',
                      border: '1px solid rgba(212, 175, 55, 0.3)',
                      borderRadius: '6px',
                      fontSize: '11px',
                      fontWeight: '600',
                      cursor: 'pointer',
                      flexShrink: 0,
                    }}
                  >
                    تعديل
                  </button>
                </div>
              ))
            )}
          </div>

          {/* Footer Link */}
          <div
            style={{
              padding: '10px 16px',
              borderTop: '1px solid rgba(255, 255, 255, 0.08)',
              backgroundColor: 'rgba(0, 0, 0, 0.2)',
              textAlign: 'center'
            }}
          >
            <Link
              to="/admin/inventory"
              onClick={() => setIsOpen(false)}
              style={{
                color: '#d4af37',
                fontSize: '12px',
                fontWeight: '600',
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              عرض جدول المخزون بالكامل
              <span className="material-symbols-outlined text-[14px]">arrow_left</span>
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}

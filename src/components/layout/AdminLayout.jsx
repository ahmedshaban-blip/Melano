import { useState, useEffect } from 'react'
import { NavLink } from 'react-router-dom'
import { currentUser } from '../../services/authService.js'
import { supabase } from '../../lib/supabaseClient.js'
import { AdminNotificationBell } from '../admin/AdminNotificationBell.jsx'
import { AdminCommandPalette } from '../admin/AdminCommandPalette.jsx'

export function AdminLayout({ children, title }) {
  const [user, setUser] = useState(null)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false)

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setIsCommandPaletteOpen((prev) => !prev)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  useEffect(() => {
    let isMounted = true
    async function loadUser() {
      try {
        const u = await currentUser()
        if (isMounted) {
          setUser(u)
        }
      } catch (err) {
        console.error('Error fetching admin user:', err)
      }
    }
    loadUser()
    return () => {
      isMounted = false
    }
  }, [])

  const handleSignOut = async () => {
    try {
      await supabase.auth.signOut()
      window.location.href = '/'
    } catch (err) {
      console.error('Error signing out:', err)
    }
  }

  // Fallback defaults
  const displayName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'المدير'
  const displayEmail = user?.email || 'milano-luxury.it'
  const avatarLetter = displayName[0].toUpperCase()

  return (
    <div className="admin-layout-root page-shell--admin" dir="rtl">
      {/* Sidebar Navigation */}
      <aside className={`admin-sidebar ${isSidebarOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-brand">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h1>ميلانو - لوحة التحكم</h1>
              <p className="font-label-sm text-inverse-on-surface/60 mt-1">بوابة الإدارة</p>
            </div>
            <button
              className="admin-sidebar-close"
              onClick={() => setIsSidebarOpen(false)}
              aria-label="إغلاق القائمة"
            >
              ✕
            </button>
          </div>
        </div>

        <nav className="sidebar-nav">
          <NavLink
            to="/admin"
            end
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            onClick={() => setIsSidebarOpen(false)}
          >
            <span className="material-symbols-outlined">dashboard</span>
            لوحة القيادة
          </NavLink>

          <NavLink
            to="/admin/inventory"
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            onClick={() => setIsSidebarOpen(false)}
          >
            <span className="material-symbols-outlined">inventory_2</span>
            المخزون
          </NavLink>

          <NavLink
            to="/admin/orders"
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            onClick={() => setIsSidebarOpen(false)}
          >
            <span className="material-symbols-outlined">receipt_long</span>
            الطلبات
          </NavLink>

          <NavLink
            to="/admin/clients"
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            onClick={() => setIsSidebarOpen(false)}
          >
            <span className="material-symbols-outlined">group</span>
            العملاء
          </NavLink>

          <NavLink
            to="/admin/analytics"
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            onClick={() => setIsSidebarOpen(false)}
          >
            <span className="material-symbols-outlined">trending_up</span>
            التحليلات
          </NavLink>

          <NavLink
            to="/admin/search-insights"
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            onClick={() => setIsSidebarOpen(false)}
          >
            <span className="material-symbols-outlined">manage_search</span>
            بحث العملاء
          </NavLink>
        </nav>

        <div className="sidebar-footer" style={{ position: 'relative' }}>
          <div
            className="user-profile"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            style={{
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '8px 12px',
              borderRadius: 'var(--radius-md)',
              transition: 'background-color 150ms ease',
              backgroundColor: isMenuOpen ? 'rgba(255, 255, 255, 0.05)' : 'transparent'
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'}
            onMouseLeave={(e) => {
              if (!isMenuOpen) {
                e.currentTarget.style.backgroundColor = 'transparent'
              }
            }}
          >
            <div className="profile-avatar" style={{
              width: '42px',
              height: '42px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #E7B7D5 0%, #d279af 100%)',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: '700',
              fontSize: '18px',
              boxShadow: 'inset 0 1px 3px rgba(255,255,255,0.3), 0 4px 10px rgba(0,0,0,0.3)',
              border: '1px solid rgba(255,255,255,0.2)',
              flexShrink: 0
            }}>
              {avatarLetter}
            </div>
            <div className="profile-details" style={{ flexGrow: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '2px' }}>
              <p className="profile-name" style={{
                margin: 0,
                fontWeight: '600',
                color: 'var(--admin-color-inverse-on-surface)',
                fontSize: '14px',
                lineHeight: '1.3',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis'
              }}>
                {displayName}
              </p>
              <p className="profile-email" style={{
                margin: 0,
                fontSize: '11px',
                color: 'rgba(248, 240, 242, 0.45)',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap'
              }}>
                {displayEmail}
              </p>
            </div>
            <span className="material-symbols-outlined text-[16px]" style={{ color: 'rgba(248, 240, 242, 0.5)', flexShrink: 0 }}>
              unfold_more
            </span>
          </div>

          {isMenuOpen && (
            <>
              {/* Click outside to close */}
              <div
                style={{
                  position: 'fixed',
                  inset: 0,
                  zIndex: 998,
                  background: 'transparent'
                }}
                onClick={() => setIsMenuOpen(false)}
              />

              {/* Dropdown Menu Card */}
              <div
                style={{
                  position: 'absolute',
                  bottom: '100%',
                  right: '12px',
                  left: '12px',
                  marginBottom: '8px',
                  backgroundColor: 'var(--admin-color-inverse-surface)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: 'var(--radius-lg)',
                  boxShadow: '0 -4px 20px rgba(0, 0, 0, 0.3)',
                  padding: '8px 0',
                  zIndex: 999,
                  display: 'flex',
                  flexDirection: 'column'
                }}
              >
                <div style={{ padding: '12px 16px', borderBottom: '1px solid rgba(255, 255, 255, 0.08)' }}>
                  <p style={{ margin: 0, fontSize: '11px', color: 'rgba(248, 240, 242, 0.4)', fontWeight: 'bold' }}>دخول بصفتك</p>
                  <p style={{ margin: '4px 0 0 0', fontSize: '13px', fontWeight: 'bold', color: 'var(--admin-color-primary-fixed)' }}>
                    {displayName}
                  </p>
                </div>
                <button
                  onClick={handleSignOut}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    width: '100%',
                    padding: '12px 16px',
                    background: 'transparent',
                    border: 'none',
                    color: '#f87171',
                    textAlign: 'right',
                    fontSize: '13px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    transition: 'background-color 150ms ease'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(220, 38, 38, 0.1)'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                >
                  <span className="material-symbols-outlined text-[18px]">logout</span>
                  تسجيل الخروج
                </button>
              </div>
            </>
          )}
        </div>
      </aside>

      {/* Backdrop overlay for mobile sidebar */}
      {isSidebarOpen && (
        <div
          className="admin-sidebar-backdrop"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Mobile Top Header */}
      <header className="admin-mobile-header">
        <button
          className="admin-mobile-toggle"
          onClick={() => setIsSidebarOpen(true)}
          aria-label="فتح القائمة"
        >
          <span className="material-symbols-outlined">menu</span>
        </button>
        <span className="mobile-header-brand">ميلانو - لوحة التحكم</span>
      </header>

      {/* Main Content Area */}
      <main className="admin-main-content">
        <header
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '24px',
            gap: '16px',
            flexWrap: 'wrap'
          }}
        >
          <div>
            {title && (
              <>
                <span className="eyebrow-label" style={{ fontSize: '12px', display: 'block', marginBottom: '4px' }}>إدارة المتجر</span>
                <h2 style={{ fontSize: '24px', fontWeight: 'bold', margin: 0 }}>{title}</h2>
              </>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button
              type="button"
              onClick={() => setIsCommandPaletteOpen(true)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '8px 16px',
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                borderRadius: '24px',
                color: 'rgba(255, 255, 255, 0.7)',
                fontSize: '13px',
                cursor: 'pointer',
                transition: 'all 150ms ease'
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'}
            >
              <span className="material-symbols-outlined" style={{ fontSize: '18px', color: '#d4af37' }}>search</span>
              <span>ابحث عن صفحة، منتج، عميل...</span>
              <kbd style={{ backgroundColor: 'rgba(255,255,255,0.1)', padding: '2px 6px', borderRadius: '4px', fontSize: '10px', fontWeight: 'bold' }}>Ctrl+K</kbd>
            </button>

            <AdminNotificationBell />
          </div>
        </header>

        {children}
      </main>

      <AdminCommandPalette isOpen={isCommandPaletteOpen} onClose={() => setIsCommandPaletteOpen(false)} />
    </div>
  )
}

import { useState, useEffect } from 'react'
import { NavLink, Outlet, useMatches } from 'react-router-dom'
import { currentUser, signOut } from '../../../features/auth/index.js'
import { AdminNotificationBell, AdminCommandPalette } from '../../../features/admin/notifications/index.js'
import { RestockModal } from '../../../features/admin/dashboard/index.js'
import { restockProduct as applyRestockToInventory } from '../../../features/admin/inventory/index.js'
import { productRow, dashboardProductFromRow, productImageUrlFallback } from '../../../features/catalog/index.js'
import '../../../styles/fonts-admin.css'
import '../../../styles/admin.css'

export function AdminLayout({ children, title }) {
  const matches = useMatches()
  const routeTitle = [...matches].reverse().find((match) => match.handle?.title)?.handle?.title
  const resolvedTitle = title ?? routeTitle
  const [user, setUser] = useState(null)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false)
  const [restockProduct, setRestockProduct] = useState(null)
  const [restockAmount, setRestockAmount] = useState(10)
  const [isUpdatingStock, setIsUpdatingStock] = useState(false)
  const [stockError, setStockError] = useState('')

  const handleNotificationClick = async (item) => {
    const productId = item.productId || item.entityId || (item.id ? String(item.id).replace(/^(stock|product)-/, '') : null)
    if (!productId) return
    try {
      const prodRow = await productRow(productId)
      if (prodRow) {
        setRestockProduct(dashboardProductFromRow(prodRow))
      } else {
        setRestockProduct({
          id: productId,
          title: item.title || 'منتج ميلانو',
          status: 'مخزون منخفض',
          statusClass: 'status-low',
          quantity: 5,
          imageUrl: item.imageUrl || productImageUrlFallback()
        })
      }
    } catch {
      setRestockProduct({
        id: productId,
        title: item.title || 'منتج ميلانو',
        status: 'مخزون منخفض',
        statusClass: 'status-low',
        quantity: 5,
        imageUrl: item.imageUrl || productImageUrlFallback()
      })
    }
  }

  const handleSaveStock = async () => {
    if (!restockProduct) return
    setIsUpdatingStock(true)
    setStockError('')
    try {
      await applyRestockToInventory(restockProduct.id, restockProduct.quantity, restockAmount)
      setRestockProduct(null)
      window.location.reload()
    } catch (err) {
      console.error('Error updating stock from AdminLayout:', err)
      setStockError(err.message || 'تعذر تحديث المخزون')
    } finally {
      setIsUpdatingStock(false)
    }
  }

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
      await signOut()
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
            title={`${displayName} — ${displayEmail}`}
            style={{
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
              gap: '10px',
              padding: '18px 12px 14px',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid rgba(255, 255, 255, 0.09)',
              background: 'linear-gradient(180deg, rgba(255, 255, 255, 0.06), rgba(255, 255, 255, 0.02))',
              transition: 'background-color 150ms ease, border-color 150ms ease',
              backgroundColor: isMenuOpen ? 'rgba(255, 255, 255, 0.07)' : undefined
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.07)'}
            onMouseLeave={(e) => {
              if (!isMenuOpen) {
                e.currentTarget.style.backgroundColor = ''
              }
            }}
          >
            <div className="profile-avatar" style={{
              width: '56px',
              height: '56px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #E7B7D5 0%, #d279af 100%)',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: '700',
              fontSize: '22px',
              boxShadow: 'inset 0 1px 3px rgba(255,255,255,0.3), 0 4px 10px rgba(0,0,0,0.3)',
              border: '1px solid rgba(255,255,255,0.2)',
              flexShrink: 0
            }}>
              {avatarLetter}
            </div>
            <div className="profile-details" style={{ width: '100%', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <p className="profile-name" title={displayName} style={{
                margin: 0,
                fontWeight: '700',
                color: 'var(--admin-color-inverse-on-surface)',
                fontSize: '15px',
                lineHeight: '1.6',
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
                overflowWrap: 'anywhere'
              }}>
                {displayName}
              </p>
              <p className="profile-email" title={displayEmail} style={{
                margin: 0,
                fontSize: '11.5px',
                direction: 'ltr',
                color: 'rgba(248, 240, 242, 0.55)',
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
            {resolvedTitle && (
              <>
                <span className="eyebrow-label" style={{ fontSize: '12px', display: 'block', marginBottom: '4px' }}>إدارة المتجر</span>
                <h2 style={{ fontSize: '24px', fontWeight: 'bold', margin: 0 }}>{resolvedTitle}</h2>
              </>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <button
              type="button"
              onClick={() => setIsCommandPaletteOpen(true)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '9px 18px',
                background: 'linear-gradient(135deg, #FAF4EB 0%, #F3E8D8 100%)',
                border: '1px solid rgba(115, 92, 0, 0.22)',
                borderRadius: '28px',
                color: '#2B2118',
                fontSize: '13px',
                fontWeight: '600',
                cursor: 'pointer',
                boxShadow: '0 2px 8px rgba(115, 92, 0, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.9)',
                transition: 'all 150ms ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = '#735C00'
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(115, 92, 0, 0.15)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'rgba(115, 92, 0, 0.22)'
                e.currentTarget.style.boxShadow = '0 2px 8px rgba(115, 92, 0, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.9)'
              }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: '20px', color: '#735C00', fontWeight: '600' }}>search</span>
              <span style={{ color: '#4D4635', fontWeight: '600' }}>البحث الشامل والتوجيه السريع...</span>
              <kbd
                style={{
                  backgroundColor: '#735C00',
                  color: '#FFFFFF',
                  padding: '3px 8px',
                  borderRadius: '6px',
                  fontSize: '11px',
                  fontWeight: '700',
                  letterSpacing: '0.5px',
                  boxShadow: '0 1px 3px rgba(0, 0, 0, 0.25)'
                }}
              >
                Ctrl+K
              </kbd>
            </button>

            <AdminNotificationBell onNotificationClick={handleNotificationClick} />
          </div>
        </header>

        {children ?? <Outlet />}
      </main>

      <AdminCommandPalette isOpen={isCommandPaletteOpen} onClose={() => setIsCommandPaletteOpen(false)} />

      <RestockModal
        product={restockProduct}
        restockAmount={restockAmount}
        setRestockAmount={setRestockAmount}
        isUpdatingStock={isUpdatingStock}
        stockError={stockError}
        onClose={() => setRestockProduct(null)}
        onSaveStock={handleSaveStock}
      />
    </div>
  )
}

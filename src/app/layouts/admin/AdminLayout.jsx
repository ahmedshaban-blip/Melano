import { useState, useEffect } from 'react'
import { Outlet, useMatches } from 'react-router-dom'
import { currentUser, signOut } from '../../../features/auth/index.js'
import { AdminCommandPalette } from '../../../features/admin/notifications/index.js'
import { RestockModal } from '../../../features/admin/dashboard/index.js'
import { restockProduct as applyRestockToInventory } from '../../../features/admin/inventory/index.js'
import { productRow, dashboardProductFromRow, productImageUrlFallback } from '../../../features/catalog/index.js'
import { AdminContentHeader } from './components/AdminContentHeader.jsx'
import { AdminMobileHeader } from './components/AdminMobileHeader.jsx'
import { AdminSidebar } from './components/AdminSidebar.jsx'
import '../../../styles/fonts-admin.css'
import '../../../styles/admin.css'
import '../../../styles/admin-editorial-atelier.css'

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
      <AdminSidebar
        isSidebarOpen={isSidebarOpen}
        isMenuOpen={isMenuOpen}
        displayName={displayName}
        displayEmail={displayEmail}
        avatarLetter={avatarLetter}
        onCloseSidebar={() => setIsSidebarOpen(false)}
        onToggleMenu={() => setIsMenuOpen(!isMenuOpen)}
        onCloseMenu={() => setIsMenuOpen(false)}
        onSignOut={handleSignOut}
      />

      {/* Backdrop overlay for mobile sidebar */}
      {isSidebarOpen && (
        <div
          className="admin-sidebar-backdrop"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Mobile Top Header */}
      <AdminMobileHeader onOpenSidebar={() => setIsSidebarOpen(true)} />

      {/* Main Content Area */}
      <main className="admin-main-content">
        <AdminContentHeader
          resolvedTitle={resolvedTitle}
          onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
          onNotificationClick={handleNotificationClick}
        />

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

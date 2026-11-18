import { Outlet, useMatches } from 'react-router-dom'
import { AdminCommandPalette } from '../../../features/admin/notifications/index.js'
import { RestockModal } from '../../../features/admin/dashboard/index.js'
import { AdminContentHeader } from './components/AdminContentHeader.jsx'
import { AdminMobileHeader } from './components/AdminMobileHeader.jsx'
import { AdminSidebar } from './components/AdminSidebar.jsx'
import { useAdminLayoutChrome } from './hooks/useAdminLayoutChrome.js'
import { useAdminRestockFlow } from './hooks/useAdminRestockFlow.js'
import '../../../styles/fonts-admin.css'
import '../../../styles/admin.css'
import '../../../styles/admin-editorial-atelier.css'

export function AdminLayout({ children, title }) {
  const matches = useMatches()
  const routeTitle = [...matches].reverse().find((match) => match.handle?.title)?.handle?.title
  const resolvedTitle = title ?? routeTitle
  const { openSidebar, openCommandPalette, commandPaletteProps, sidebarProps } = useAdminLayoutChrome()
  const { handleNotificationClick, dialogProps } = useAdminRestockFlow()

  return (
    <div className="admin-layout-root page-shell--admin" dir="rtl">
      <AdminSidebar {...sidebarProps} />

      {/* Backdrop overlay for mobile sidebar */}
      {sidebarProps.isSidebarOpen && (
        <div className="admin-sidebar-backdrop" onClick={sidebarProps.onCloseSidebar} />
      )}

      <AdminMobileHeader onOpenSidebar={openSidebar} />

      {/* Main Content Area */}
      <main className="admin-main-content">
        <AdminContentHeader
          resolvedTitle={resolvedTitle}
          onOpenCommandPalette={openCommandPalette}
          onNotificationClick={handleNotificationClick}
        />

        {children ?? <Outlet />}
      </main>

      <AdminCommandPalette {...commandPaletteProps} />
      <RestockModal {...dialogProps} />
    </div>
  )
}

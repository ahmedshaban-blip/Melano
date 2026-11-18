import { useEffect } from 'react'
import { ADMIN_SIDEBAR_LINKS } from './adminSidebarLinks.js'
import { AdminSidebarNavLink } from './AdminSidebarNavLink.jsx'
import { AdminSidebarUserMenu } from './AdminSidebarUserMenu.jsx'

export function AdminSidebar({
  isSidebarOpen,
  isMenuOpen,
  displayName,
  displayEmail,
  avatarLetter,
  onCloseSidebar,
  onToggleMenu,
  onCloseMenu,
  onSignOut
}) {
  useEffect(() => {
    if (!isMenuOpen) return
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onCloseMenu()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isMenuOpen, onCloseMenu])

  return (
    <aside className={`admin-sidebar ${isSidebarOpen ? 'sidebar-open' : ''}`}>
      <div className="sidebar-brand">
        <div className="sidebar-brand__row">
          <div>
            <h1>ميلانو - لوحة التحكم</h1>
            <p className="font-label-sm text-inverse-on-surface/60 mt-1">بوابة الإدارة</p>
          </div>
          <button
            type="button"
            className="admin-sidebar-close"
            onClick={onCloseSidebar}
            aria-label="إغلاق القائمة"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>
      </div>

      <nav className="sidebar-nav">
        {ADMIN_SIDEBAR_LINKS.map((link) => (
          <AdminSidebarNavLink key={link.to} link={link} onNavigate={onCloseSidebar} />
        ))}
      </nav>

      <AdminSidebarUserMenu
        isMenuOpen={isMenuOpen}
        displayName={displayName}
        displayEmail={displayEmail}
        avatarLetter={avatarLetter}
        onToggleMenu={onToggleMenu}
        onCloseMenu={onCloseMenu}
        onSignOut={onSignOut}
      />
    </aside>
  )
}

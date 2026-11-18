import { useEffect } from 'react'
import { NavLink } from 'react-router-dom'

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
        <NavLink
          to="/admin"
          end
          className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          onClick={onCloseSidebar}
        >
          <span className="material-symbols-outlined">dashboard</span>
          <span className="sidebar-link__label">لوحة القيادة</span>
        </NavLink>

        <NavLink
          to="/admin/inventory"
          end
          className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          onClick={onCloseSidebar}
        >
          <span className="material-symbols-outlined">inventory_2</span>
          <span className="sidebar-link__label">المخزون</span>
        </NavLink>

        <NavLink
          to="/admin/inventory/image-audit"
          className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          onClick={onCloseSidebar}
        >
          <span className="material-symbols-outlined">image_search</span>
          <span className="sidebar-link__label">فحص الصور</span>
        </NavLink>

        <NavLink
          to="/admin/orders"
          className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          onClick={onCloseSidebar}
        >
          <span className="material-symbols-outlined">receipt_long</span>
          <span className="sidebar-link__label">الطلبات</span>
        </NavLink>

        <NavLink
          to="/admin/clients"
          className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          onClick={onCloseSidebar}
        >
          <span className="material-symbols-outlined">group</span>
          <span className="sidebar-link__label">العملاء</span>
        </NavLink>

        <NavLink
          to="/admin/analytics"
          className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          onClick={onCloseSidebar}
        >
          <span className="material-symbols-outlined">trending_up</span>
          <span className="sidebar-link__label">التحليلات</span>
        </NavLink>

        <NavLink
          to="/admin/search-insights"
          className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          onClick={onCloseSidebar}
        >
          <span className="material-symbols-outlined">manage_search</span>
          <span className="sidebar-link__label">بحث العملاء</span>
        </NavLink>
      </nav>

      <div className="sidebar-footer">
        <button
          type="button"
          className={`user-profile ${isMenuOpen ? 'is-open' : ''}`}
          onClick={onToggleMenu}
          title={`${displayName} — ${displayEmail}`}
          aria-haspopup="menu"
          aria-expanded={isMenuOpen}
          aria-label={`حساب ${displayName}`}
        >
          <div className="profile-avatar" aria-hidden="true">
            {avatarLetter}
          </div>
          <div className="profile-details">
            <p className="profile-name" title={displayName}>
              {displayName}
            </p>
            <p className="profile-email" title={displayEmail}>
              {displayEmail}
            </p>
          </div>
          <span className="material-symbols-outlined user-profile__chevron" aria-hidden="true">
            unfold_more
          </span>
        </button>

        {isMenuOpen && (
          <>
            {/* Click outside to close */}
            <button
              type="button"
              className="user-profile-scrim"
              onClick={onCloseMenu}
              aria-label="إغلاق قائمة الحساب"
              tabIndex={-1}
            />

            {/* Dropdown Menu Card */}
            <div className="user-menu" role="menu" aria-label="خيارات الحساب">
              <div className="user-menu__header">
                <p className="user-menu__role">دخول بصفتك</p>
                <p className="user-menu__name">{displayName}</p>
              </div>
              <button
                type="button"
                role="menuitem"
                className="user-menu__action"
                onClick={onSignOut}
              >
                <span className="material-symbols-outlined" aria-hidden="true">logout</span>
                تسجيل الخروج
              </button>
            </div>
          </>
        )}
      </div>
    </aside>
  )
}

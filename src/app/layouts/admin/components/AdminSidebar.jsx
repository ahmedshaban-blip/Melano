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
  return (
    <aside className={`admin-sidebar ${isSidebarOpen ? 'sidebar-open' : ''}`}>
      <div className="sidebar-brand">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1>ميلانو - لوحة التحكم</h1>
            <p className="font-label-sm text-inverse-on-surface/60 mt-1">بوابة الإدارة</p>
          </div>
          <button
            className="admin-sidebar-close"
            onClick={onCloseSidebar}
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
          onClick={onCloseSidebar}
        >
          <span className="material-symbols-outlined">dashboard</span>
          لوحة القيادة
        </NavLink>

        <NavLink
          to="/admin/inventory"
          className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          onClick={onCloseSidebar}
        >
          <span className="material-symbols-outlined">inventory_2</span>
          المخزون
        </NavLink>

        <NavLink
          to="/admin/orders"
          className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          onClick={onCloseSidebar}
        >
          <span className="material-symbols-outlined">receipt_long</span>
          الطلبات
        </NavLink>

        <NavLink
          to="/admin/clients"
          className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          onClick={onCloseSidebar}
        >
          <span className="material-symbols-outlined">group</span>
          العملاء
        </NavLink>

        <NavLink
          to="/admin/analytics"
          className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          onClick={onCloseSidebar}
        >
          <span className="material-symbols-outlined">trending_up</span>
          التحليلات
        </NavLink>

        <NavLink
          to="/admin/search-insights"
          className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          onClick={onCloseSidebar}
        >
          <span className="material-symbols-outlined">manage_search</span>
          بحث العملاء
        </NavLink>
      </nav>

      <div className="sidebar-footer" style={{ position: 'relative' }}>
        <div
          className="user-profile"
          onClick={onToggleMenu}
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
              onClick={onCloseMenu}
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
                onClick={onSignOut}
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
  )
}

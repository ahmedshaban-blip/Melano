import { NavLink } from 'react-router-dom'

export function AdminLayout({ children, title }) {
  return (
    <div className="admin-layout-root" dir="rtl">
      {/* Sidebar Navigation */}
      <aside className="admin-sidebar">
        <div className="sidebar-brand">
          <h1>ميلانو - لوحة التحكم</h1>
          <p className="font-label-sm text-inverse-on-surface/60 mt-1">بوابة الإدارة</p>
        </div>
        
        <nav className="sidebar-nav">
          <NavLink 
            to="/admin" 
            end
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          >
            <span className="material-symbols-outlined">dashboard</span>
            لوحة القيادة
          </NavLink>
          
          <NavLink 
            to="/admin/inventory" 
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          >
            <span className="material-symbols-outlined">inventory_2</span>
            المخزون
          </NavLink>
          
          <NavLink 
            to="/admin/orders" 
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          >
            <span className="material-symbols-outlined">receipt_long</span>
            الطلبات
          </NavLink>
          
          <NavLink 
            to="/admin/clients" 
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          >
            <span className="material-symbols-outlined">group</span>
            العملاء
          </NavLink>
          
          <a className="sidebar-link" href="#" onClick={(e) => e.preventDefault()}>
            <span className="material-symbols-outlined">trending_up</span>
            التحليلات
          </a>
        </nav>
        
        <div className="sidebar-footer">
          <div className="user-profile">
            <div className="profile-avatar">م</div>
            <div className="profile-details">
              <p className="profile-name">المدير</p>
              <p className="profile-email">milano-luxury.it</p>
            </div>
          </div>
        </div>
      </aside>
      
      {/* Main Content Area */}
      <main className="admin-main-content">
        {title && (
          <header className="dashboard-header" style={{ marginBottom: '24px' }}>
            <div>
              <span className="eyebrow-label" style={{ fontSize: '12px', display: 'block', marginBottom: '4px' }}>إدارة المتجر</span>
              <h2 style={{ fontSize: '24px', fontWeight: 'bold' }}>{title}</h2>
            </div>
          </header>
        )}
        {children}
      </main>
    </div>
  )
}

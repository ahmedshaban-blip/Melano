import { NavLink } from 'react-router-dom'

export function AdminLayout({ children, title }) {
  return (
    <div className="admin-layout" dir="rtl">
      <aside className="admin-sidebar">
        <strong>MILANO Admin</strong>
        <NavLink to="/admin">لوحة التحكم</NavLink>
        <NavLink to="/admin/inventory">المخزون</NavLink>
      </aside>
      <main className="admin-main">
        <header>
          <span className="eyebrow-label">إدارة المتجر</span>
          <h1>{title}</h1>
        </header>
        {children}
      </main>
    </div>
  )
}

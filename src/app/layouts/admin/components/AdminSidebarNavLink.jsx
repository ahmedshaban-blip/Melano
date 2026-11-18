import { NavLink } from 'react-router-dom'

export function AdminSidebarNavLink({ link, onNavigate }) {
  return (
    <NavLink
      to={link.to}
      end={link.end}
      className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
      onClick={onNavigate}
    >
      <span className="material-symbols-outlined">{link.icon}</span>
      <span className="sidebar-link__label">{link.label}</span>
    </NavLink>
  )
}

import { Link } from 'react-router-dom'

export function Breadcrumbs({ links }) {
  return (
    <nav className="breadcrumbs" aria-label="مسار الصفحة">
      {links.map((link) => (
        <Link key={link.href} to={link.href}>
          {link.label}
        </Link>
      ))}
    </nav>
  )
}

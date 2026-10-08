import { Link } from 'react-router-dom'

export function ProductBreadcrumbs({ productTitle }) {
  return (
    <nav className="product-breadcrumbs" aria-label="مسار الصفحة">
      <Link to="/">الرئيسية</Link>
      <span className="material-symbols-outlined separator mirror-rtl">chevron_right</span>
      <Link to="/collection">المنتجات</Link>
      <span className="material-symbols-outlined separator mirror-rtl">chevron_right</span>
      <span className="current">{productTitle}</span>
    </nav>
  )
}

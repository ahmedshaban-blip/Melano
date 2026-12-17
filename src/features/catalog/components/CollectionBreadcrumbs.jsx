export function CollectionBreadcrumbs() {
  return (
    <nav className="collection-breadcrumbs" aria-label="مسار الصفحة">
      <a href="/">الرئيسية</a>
      <svg className="collection-breadcrumbs__sep" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>
      <span>المنتجات</span>
    </nav>
  )
}

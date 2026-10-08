import { Link } from 'react-router-dom'

export function SearchResultsInitialEmpty() {
  return (
    <div className="search-results-empty">
      <span className="material-symbols-outlined" aria-hidden="true">search</span>
      <h2>ابدئي بالبحث الآن</h2>
      <p>اكتبي كلمات البحث في الحقل أعلاه أو اختاري أحد التصنيفات الشائعة للبدء.</p>
      <Link className="button button--primary" to="/collection">تصفحي كل المنتجات</Link>
    </div>
  )
}

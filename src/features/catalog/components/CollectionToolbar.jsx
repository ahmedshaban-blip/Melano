import { CollectionBreadcrumbs } from './CollectionBreadcrumbs.jsx'

export function CollectionToolbar({
  sortBy,
  onSortChange,
  viewMode,
  onViewModeChange,
  activeFiltersCount,
  onFilterToggle,
  breadcrumbs,
}) {
  return (
    <div className="collection-toolbar">
      {breadcrumbs || <CollectionBreadcrumbs />}
      <div className="collection-toolbar__controls">
        <button
          type="button"
          className="filter-toggle-btn"
          onClick={onFilterToggle}
          aria-label="تصفية المنتجات"
        >
          <span className="material-symbols-outlined">tune</span>
          <span>تصفية</span>
          {activeFiltersCount > 0 && (
            <span className="filter-toggle-btn__badge">{activeFiltersCount}</span>
          )}
        </button>
        <select
          aria-label="ترتيب المنتجات"
          value={sortBy}
          onChange={(e) => onSortChange(e.target.value)}
        >
          <option value="popular">الأكثر شعبية</option>
          <option value="price-asc">السعر: من الأقل إلى الأعلى</option>
          <option value="price-desc">السعر: من الأعلى إلى الأقل</option>
          <option value="newest">أحدث المنتجات</option>
        </select>
        <div className="collection-view-toggle collection-view-toggle--desktop" role="group" aria-label="طريقة عرض المنتجات">
          <button
            type="button"
            className={`view-toggle-btn ${viewMode === 'grid' ? 'view-toggle-btn--active' : ''}`}
            onClick={() => onViewModeChange('grid')}
            aria-label="عرض شبكة"
            aria-pressed={viewMode === 'grid'}
          >
            <span className="material-symbols-outlined">grid_view</span>
          </button>
          <button
            type="button"
            className={`view-toggle-btn ${viewMode === 'list' ? 'view-toggle-btn--active' : ''}`}
            onClick={() => onViewModeChange('list')}
            aria-label="عرض قائمة"
            aria-pressed={viewMode === 'list'}
          >
            <span className="material-symbols-outlined">view_list</span>
          </button>
        </div>
      </div>
    </div>
  )
}

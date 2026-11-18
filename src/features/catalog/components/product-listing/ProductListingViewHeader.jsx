export function ProductListingViewHeader({ filteredCount, viewMode, onViewModeChange }) {
  return (
    <div className="products-view-header">
      <span className="products-count-text">
        {filteredCount} منتج
      </span>
      <div className="collection-view-toggle" role="group" aria-label="طريقة عرض المنتجات">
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
  )
}

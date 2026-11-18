import { ALL_CATEGORIES } from '../constants/constants.js'
import { CategoryFilterGroup } from './collection-sidebar/CategoryFilterGroup.jsx'
import { BrandFilterGroup } from './collection-sidebar/BrandFilterGroup.jsx'
import { PriceRangeFilter } from './collection-sidebar/PriceRangeFilter.jsx'

export function CollectionSidebar({
  categories = ALL_CATEGORIES,
  selectedCategories,
  onCategoryToggle,
  allBrands,
  selectedBrands,
  onBrandToggle,
  onClearFilters,
  maxPrice,
  maxLimit,
  onPriceChange,
  isOpen,
  onClose,
}) {
  return (
    <aside className={`collection-sidebar${isOpen ? ' collection-sidebar--open' : ''}`} aria-label="فلاتر المنتجات">
      <div className="filter-drawer-header">
        <h3>تصفية المنتجات</h3>
        <button type="button" className="filter-drawer-close-btn" onClick={onClose} aria-label="إغلاق">
          ✕
        </button>
      </div>
      <div className="filter-drawer-content">
        <CategoryFilterGroup
          categories={categories}
          selectedCategories={selectedCategories}
          onCategoryToggle={onCategoryToggle}
        />
        <BrandFilterGroup
          allBrands={allBrands}
          selectedBrands={selectedBrands}
          onBrandToggle={onBrandToggle}
        />
        <PriceRangeFilter maxPrice={maxPrice} maxLimit={maxLimit} onPriceChange={onPriceChange} />
        <button className="collection-clear-filters" type="button" onClick={onClearFilters}>
          مسح جميع الفلاتر
        </button>
      </div>
      <div className="filter-drawer-footer">
        <button className="button button--primary" type="button" onClick={onClose}>
          عرض النتائج
        </button>
      </div>
    </aside>
  )
}

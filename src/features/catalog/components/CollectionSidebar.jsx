import { useState } from 'react'
import { ALL_CATEGORIES, CATEGORY_LABELS, BRANDS_VISIBLE_LIMIT } from '../constants/constants.js'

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
  const [showAllBrands, setShowAllBrands] = useState(false)
  const visibleBrands = showAllBrands ? allBrands : allBrands.slice(0, BRANDS_VISIBLE_LIMIT)
  const hasMore = allBrands.length > BRANDS_VISIBLE_LIMIT

  return (
    <aside className={`collection-sidebar${isOpen ? ' collection-sidebar--open' : ''}`} aria-label="فلاتر المنتجات">
      <div className="filter-drawer-header">
        <h3>تصفية المنتجات</h3>
        <button type="button" className="filter-drawer-close-btn" onClick={onClose} aria-label="إغلاق">
          ✕
        </button>
      </div>
      <div className="filter-drawer-content">
        {categories.length > 0 ? (
        <section className="collection-filter-group">
          <h2>الفئة</h2>
          <ul className="collection-filter-list">
            {categories.map((catName) => (
              <li key={catName}>
                <label className="collection-filter-option">
                  <input
                    type="checkbox"
                    checked={selectedCategories.includes(catName)}
                    onChange={() => onCategoryToggle(catName)}
                  />
                  <span>{CATEGORY_LABELS[catName] || catName}</span>
                </label>
              </li>
            ))}
          </ul>
        </section>
        ) : null}
        {allBrands.length > 0 ? (
          <section className="collection-filter-group">
            <h2>العلامة التجارية</h2>
            <ul className="collection-filter-list">
              {visibleBrands.map((brand) => (
                <li key={brand}>
                  <label className="collection-filter-option">
                    <input
                      type="checkbox"
                      checked={selectedBrands.includes(brand)}
                      onChange={() => onBrandToggle(brand)}
                    />
                    <span>{brand}</span>
                  </label>
                </li>
              ))}
            </ul>
            {hasMore ? (
              <button
                type="button"
                className="collection-filter-show-more"
                onClick={() => setShowAllBrands((prev) => !prev)}
              >
                {showAllBrands
                  ? `عرض أقل ▴`
                  : `عرض أكثر (${allBrands.length - BRANDS_VISIBLE_LIMIT}) ▾`}
              </button>
            ) : null}
          </section>
        ) : null}
        <section className="collection-filter-group">
          <h2>نطاق السعر</h2>
          <input
            className="collection-price-range"
            type="range"
            min="0"
            max={maxLimit}
            step="10"
            value={maxPrice}
            onChange={(e) => onPriceChange(Number(e.target.value))}
            aria-label="نطاق السعر"
          />
          <div className="collection-price-labels">
            <span>٠ ج.م</span>
            <span>{maxPrice} ج.م</span>
          </div>
        </section>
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

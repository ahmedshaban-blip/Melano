import { CATEGORY_LABELS } from '../../constants/constants.js'

export function CategoryFilterGroup({ categories, selectedCategories, onCategoryToggle }) {
  if (categories.length === 0) return null

  return (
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
  )
}

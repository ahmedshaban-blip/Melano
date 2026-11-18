import { useState } from 'react'
import { BRANDS_VISIBLE_LIMIT } from '../../constants/constants.js'

export function BrandFilterGroup({ allBrands, selectedBrands, onBrandToggle }) {
  const [showAllBrands, setShowAllBrands] = useState(false)
  const visibleBrands = showAllBrands ? allBrands : allBrands.slice(0, BRANDS_VISIBLE_LIMIT)
  const hasMore = allBrands.length > BRANDS_VISIBLE_LIMIT

  if (allBrands.length === 0) return null

  return (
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
  )
}

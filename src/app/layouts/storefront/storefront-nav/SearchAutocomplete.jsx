import { useId } from 'react'
import { productImageUrlFallback } from '../../../../features/catalog/index.js'
import { OptimizedImage } from '../../../../shared/ui/OptimizedImage.jsx'
import { SuggestionGroup } from './SuggestionGroup.jsx'

export function SearchAutocomplete({ instanceKey, isVisible, value, onChange, onFocus, suggestions, isLoading, error, onSubmit, onSelectProduct, onSelectFilter }) {
  const listboxId = useId()
  const isDropdownOpen = isVisible && value.trim().length > 0
  return (
    <form className={`home-search${instanceKey === 'mobile' ? ' home-search--mobile' : ''}`} onSubmit={onSubmit}>
      <span className="material-symbols-outlined">search</span>
      <input placeholder="ابحثي عن منتج أو علامة..." type="search" value={value} onChange={(event) => onChange(event.target.value)} onFocus={onFocus} aria-label="بحث عن المنتجات" aria-expanded={isDropdownOpen} aria-controls={isDropdownOpen ? listboxId : undefined} aria-autocomplete="list" autoComplete="off" />
      {isDropdownOpen ? <div className="home-search__dropdown" role="presentation">
        {isLoading ? <div className="home-search__status" role="status">جاري البحث...</div> : null}
        {error ? <div className="home-search__status" role="alert">{error}</div> : null}
        {!isLoading && !error ? <div id={listboxId} role="listbox" aria-label="اقتراحات البحث">
          {suggestions.products.length > 0 ? <section className="home-search__group"><h3>منتجات</h3><ul className="home-search__results">{suggestions.products.map((product) => <li key={product.id} className="home-search__result-item"><button className="home-search__result" type="button" onClick={() => onSelectProduct(product.id)}><OptimizedImage src={product.image_urls?.[0] || productImageUrlFallback()} alt={product.title} width="36" height="36" widths={[36, 72]} sizes="36px" containerStyle={{ width: '36px', height: '36px', flexShrink: 0 }} /><span className="home-search__result-copy"><span className="home-search__result-title">{product.title}</span><small>{product.brand}</small></span></button></li>)}</ul></section> : null}
          {suggestions.brands.length > 0 ? <SuggestionGroup title="علامات تجارية" icon="sell" values={suggestions.brands} onSelect={(brand) => onSelectFilter('brand', brand)} /> : null}
          {suggestions.categories.length > 0 ? <SuggestionGroup title="فئات" icon="category" values={suggestions.categories} onSelect={(category) => onSelectFilter('category', category)} /> : null}
          {suggestions.products.length === 0 && suggestions.brands.length === 0 && suggestions.categories.length === 0 ? <div className="home-search__status">لا توجد اقتراحات، جرّبي عرض كل النتائج.</div> : null}
          <button className="home-search__all-results" type="submit">عرض كل النتائج لـ «{value.trim()}»</button>
        </div> : null}
      </div> : null}
    </form>
  )
}

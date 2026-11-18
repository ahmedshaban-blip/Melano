export function InventoryToolbarSearch({ searchTerm, setSearchTerm, searchFocused, setSearchFocused }) {
  return (
    <div className={`search-input-wrapper ${searchFocused ? 'focused' : ''}`}>
      <span className="material-symbols-outlined search-icon">search</span>
      <input
        className="search-input"
        placeholder="ابحث بالاسم أو العلامة التجارية..."
        type="text"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        onFocus={() => setSearchFocused(true)}
        onBlur={() => setSearchFocused(false)}
      />
    </div>
  )
}

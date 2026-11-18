import { InventoryFilterField } from './InventoryFilterField.jsx'

export function InventoryFilterPanel({
  selectedCategory,
  setSelectedCategory,
  categoriesList,
  selectedBrand,
  setSelectedBrand,
  brandsList,
  selectedStatus,
  setSelectedStatus,
  sortBy,
  setSortBy,
  handleResetFilters,
}) {
  return (
    <div className="toolbar-filter-panel">
      <InventoryFilterField id="inv-filter-category" label="الفئة" value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)}>
        <option value="all">كل الفئات</option>
        {categoriesList.filter((c) => c !== 'all').map((cat) => (
          <option key={cat} value={cat}>{cat}</option>
        ))}
      </InventoryFilterField>

      <InventoryFilterField id="inv-filter-brand" label="العلامة التجارية" value={selectedBrand} onChange={(e) => setSelectedBrand(e.target.value)}>
        <option value="all">كل العلامات</option>
        {brandsList.filter((b) => b !== 'all').map((brd) => (
          <option key={brd} value={brd}>{brd}</option>
        ))}
      </InventoryFilterField>

      <InventoryFilterField id="inv-filter-status" label="حالة التوفر" value={selectedStatus} onChange={(e) => setSelectedStatus(e.target.value)}>
        <option value="all">كل الحالات</option>
        <option value="متوفر">متوفر</option>
        <option value="مخزون منخفض">مخزون منخفض</option>
        <option value="نفد من المخزون">نفد من المخزون</option>
      </InventoryFilterField>

      <InventoryFilterField id="inv-filter-sort" label="الترتيب حسب" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
        <option value="none">الترتيب الافتراضي</option>
        <option value="price-asc">السعر: من الأقل للأعلى</option>
        <option value="price-desc">السعر: من الأعلى للأقل</option>
        <option value="name-asc">الاسم: أ - ي</option>
      </InventoryFilterField>

      <div className="toolbar-filter-field toolbar-filter-field--action">
        <button className="action-btn action-btn--ghost" onClick={handleResetFilters}>
          <span className="material-symbols-outlined">restart_alt</span>
          إعادة ضبط
        </button>
      </div>
    </div>
  )
}

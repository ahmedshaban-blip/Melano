export function InventoryToolbar({
  searchTerm,
  setSearchTerm,
  searchFocused,
  setSearchFocused,
  isFilterOpen,
  setIsFilterOpen,
  isExporting,
  handleExport,
  onOpenBulkDiscount,
  onOpenImageAudit,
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
    <>
      <div className="controls-bar">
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
        <div className="action-buttons">
          <button className="action-btn action-btn--accent" onClick={onOpenBulkDiscount}>
            <span className="material-symbols-outlined">percent</span>
            تخفيض موحد
          </button>
          {onOpenImageAudit ? (
            <button className="action-btn" onClick={onOpenImageAudit}>
              <span className="material-symbols-outlined">image_search</span>
              فحص الصور
            </button>
          ) : null}
          <button
            className={`action-btn ${isFilterOpen ? 'is-active' : ''}`}
            onClick={() => setIsFilterOpen(!isFilterOpen)}
          >
            <span className="material-symbols-outlined">filter_list</span>
            تصفية
          </button>
          <button className="action-btn" onClick={handleExport} disabled={isExporting}>
            <span className="material-symbols-outlined">download</span>
            {isExporting ? 'جاري التصدير...' : 'تصدير'}
          </button>
        </div>
      </div>

      {isFilterOpen && (
        <div className="toolbar-filter-panel">
          <div className="toolbar-filter-field">
            <label htmlFor="inv-filter-category">الفئة</label>
            <select
              id="inv-filter-category"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="all">كل الفئات</option>
              {categoriesList.filter((c) => c !== 'all').map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div className="toolbar-filter-field">
            <label htmlFor="inv-filter-brand">العلامة التجارية</label>
            <select
              id="inv-filter-brand"
              value={selectedBrand}
              onChange={(e) => setSelectedBrand(e.target.value)}
            >
              <option value="all">كل العلامات</option>
              {brandsList.filter((b) => b !== 'all').map((brd) => (
                <option key={brd} value={brd}>{brd}</option>
              ))}
            </select>
          </div>

          <div className="toolbar-filter-field">
            <label htmlFor="inv-filter-status">حالة التوفر</label>
            <select
              id="inv-filter-status"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
            >
              <option value="all">كل الحالات</option>
              <option value="متوفر">متوفر</option>
              <option value="مخزون منخفض">مخزون منخفض</option>
              <option value="نفد من المخزون">نفد من المخزون</option>
            </select>
          </div>

          <div className="toolbar-filter-field">
            <label htmlFor="inv-filter-sort">الترتيب حسب</label>
            <select
              id="inv-filter-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="none">الترتيب الافتراضي</option>
              <option value="price-asc">السعر: من الأقل للأعلى</option>
              <option value="price-desc">السعر: من الأعلى للأقل</option>
              <option value="name-asc">الاسم: أ - ي</option>
            </select>
          </div>

          <div className="toolbar-filter-field toolbar-filter-field--action">
            <button className="action-btn action-btn--ghost" onClick={handleResetFilters}>
              <span className="material-symbols-outlined">restart_alt</span>
              إعادة ضبط
            </button>
          </div>
        </div>
      )}
    </>
  )
}

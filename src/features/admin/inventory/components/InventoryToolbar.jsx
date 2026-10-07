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
          <button
            className="action-btn"
            onClick={onOpenBulkDiscount}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '10px 16px',
              borderRadius: 'var(--radius-lg)',
              border: 'none',
              cursor: 'pointer',
              fontWeight: '500',
              fontSize: '14px',
              backgroundColor: 'var(--color-primary-container)',
              color: 'var(--color-on-primary-container)'
            }}
          >
            <span className="material-symbols-outlined">percent</span>
            تخفيض موحد
          </button>
          <button
            className={`action-btn ${isFilterOpen ? 'active' : ''}`}
            onClick={() => setIsFilterOpen(!isFilterOpen)}
            style={{
              backgroundColor: isFilterOpen ? 'var(--color-primary-container)' : 'var(--color-surface-container-high)',
              color: isFilterOpen ? 'var(--color-on-primary-container)' : 'var(--color-on-surface-variant)',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '10px 16px',
              borderRadius: 'var(--radius-lg)',
              border: 'none',
              cursor: 'pointer',
              fontWeight: '500',
              fontSize: '14px'
            }}
          >
            <span className="material-symbols-outlined">filter_list</span>
            تصفية
          </button>
          <button
            className="action-btn"
            onClick={handleExport}
            disabled={isExporting}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '10px 16px',
              borderRadius: 'var(--radius-lg)',
              border: 'none',
              cursor: 'pointer',
              fontWeight: '500',
              fontSize: '14px',
              backgroundColor: 'var(--color-surface-container-high)',
              color: 'var(--color-on-surface-variant)'
            }}
          >
            <span className="material-symbols-outlined">download</span>
            {isExporting ? 'جاري التصدير...' : 'تصدير'}
          </button>
        </div>
      </div>

      {isFilterOpen && (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '16px',
          padding: '20px 24px',
          backgroundColor: 'var(--color-surface-container-low)',
          borderBottom: '1px solid rgba(208, 197, 175, 0.15)',
          alignItems: 'flex-end'
        }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '12px', fontWeight: 'bold', color: 'var(--color-on-surface-variant)', textAlign: 'right' }}>الفئة</label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              style={{
                padding: '8px 12px',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--color-outline-variant)',
                background: 'var(--color-surface-container-lowest)',
                color: 'var(--color-on-surface)',
                fontSize: '13px',
                direction: 'rtl'
              }}
            >
              <option value="all">كل الفئات</option>
              {categoriesList.filter(c => c !== 'all').map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '12px', fontWeight: 'bold', color: 'var(--color-on-surface-variant)', textAlign: 'right' }}>العلامة التجارية</label>
            <select
              value={selectedBrand}
              onChange={(e) => setSelectedBrand(e.target.value)}
              style={{
                padding: '8px 12px',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--color-outline-variant)',
                background: 'var(--color-surface-container-lowest)',
                color: 'var(--color-on-surface)',
                fontSize: '13px',
                direction: 'rtl'
              }}
            >
              <option value="all">كل العلامات</option>
              {brandsList.filter(b => b !== 'all').map(brd => (
                <option key={brd} value={brd}>{brd}</option>
              ))}
            </select>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '12px', fontWeight: 'bold', color: 'var(--color-on-surface-variant)', textAlign: 'right' }}>حالة التوفر</label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              style={{
                padding: '8px 12px',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--color-outline-variant)',
                background: 'var(--color-surface-container-lowest)',
                color: 'var(--color-on-surface)',
                fontSize: '13px',
                direction: 'rtl'
              }}
            >
              <option value="all">كل الحالات</option>
              <option value="متوفر">متوفر</option>
              <option value="مخزون منخفض">مخزون منخفض</option>
              <option value="نفد من المخزون">نفد من المخزون</option>
            </select>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '12px', fontWeight: 'bold', color: 'var(--color-on-surface-variant)', textAlign: 'right' }}>الترتيب حسب</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              style={{
                padding: '8px 12px',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--color-outline-variant)',
                background: 'var(--color-surface-container-lowest)',
                color: 'var(--color-on-surface)',
                fontSize: '13px',
                direction: 'rtl'
              }}
            >
              <option value="none">الترتيب الافتراضي</option>
              <option value="price-asc">السعر: من الأقل للأعلى</option>
              <option value="price-desc">السعر: من الأعلى للأقل</option>
              <option value="name-asc">الاسم: أ - ي</option>
            </select>
          </div>

          <div>
            <button
              onClick={handleResetFilters}
              style={{
                padding: '8px 16px',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--color-outline-variant)',
                backgroundColor: 'transparent',
                color: 'var(--color-on-surface-variant)',
                cursor: 'pointer',
                fontSize: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                width: '100%',
                height: '38px',
                fontWeight: '600'
              }}
            >
              <span className="material-symbols-outlined text-[16px]">restart_alt</span>
              إعادة ضبط
            </button>
          </div>
        </div>
      )}
    </>
  )
}

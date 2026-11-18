export function OrdersPageHeader({ searchTerm, setSearchTerm, handleExport, isExporting }) {
  return (
    <header className="dashboard-header">
      <div>
        <h2>إدارة الطلبات</h2>
      </div>
      <div className="header-actions">
        <div className="search-input-wrapper">
          <span className="material-symbols-outlined search-icon">search</span>
          <input
            className="search-input"
            placeholder="البحث في الطلبات..."
            type="text"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
        </div>
        <button className="export-btn" onClick={handleExport} disabled={isExporting}>
          <span className="material-symbols-outlined" style={{ verticalAlign: 'middle', marginLeft: '6px' }}>download</span>
          {isExporting ? 'جاري التصدير...' : 'تصدير Excel'}
        </button>
      </div>
    </header>
  )
}

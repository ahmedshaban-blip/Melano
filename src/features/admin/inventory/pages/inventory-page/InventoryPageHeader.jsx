export function InventoryPageHeader({ errorMessage, onAddProduct }) {
  return (
    <>
      <header className="dashboard-header">
        <div>
          <h2>مخزون المنتجات</h2>
          <p className="text-on-surface-variant font-body-md">إدارة كتالوج المنتجات الفاخرة ومستويات المخزون.</p>
        </div>
        <div className="header-actions">
          <button className="add-product-btn" onClick={onAddProduct}>
            <span className="material-symbols-outlined">add</span>
            إضافة منتج
          </button>
        </div>
      </header>

      {errorMessage ? (
        <div className="luxury-dashboard-card" style={{ marginBottom: '24px', color: 'var(--color-error)', padding: '16px' }}>
          {errorMessage}
        </div>
      ) : null}
    </>
  )
}

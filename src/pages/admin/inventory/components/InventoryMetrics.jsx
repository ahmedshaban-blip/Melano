import { formatCurrency } from '../../../../services/productService.js'

export function InventoryMetrics({
  totalProductsCount,
  activeBrandsCount,
  lowStockCount,
  totalInventoryValue,
}) {
  return (
    <section className="metrics-grid-container">
      <div className="luxury-dashboard-card" style={{ padding: '20px' }}>
        <p className="card-title" style={{ fontSize: '12px', marginBottom: '8px' }}>إجمالي المنتجات</p>
        <p className="card-value" style={{ fontSize: '30px', color: 'var(--color-primary)' }}>{totalProductsCount.toLocaleString()}</p>
      </div>
      <div className="luxury-dashboard-card" style={{ padding: '20px' }}>
        <p className="card-title" style={{ fontSize: '12px', marginBottom: '8px' }}>العلامات التجارية النشطة</p>
        <p className="card-value" style={{ fontSize: '30px', color: 'var(--color-primary)' }}>{activeBrandsCount}</p>
      </div>
      <div className="luxury-dashboard-card" style={{ padding: '20px' }}>
        <p className="card-title" style={{ fontSize: '12px', marginBottom: '8px' }}>مخزون منخفض</p>
        <p className="card-value" style={{ fontSize: '30px', color: 'var(--color-error)' }}>{lowStockCount}</p>
      </div>
      <div className="luxury-dashboard-card" style={{ padding: '20px' }}>
        <p className="card-title" style={{ fontSize: '12px', marginBottom: '8px' }}>قيمة المخزون الكلية</p>
        <p className="card-value" style={{ fontSize: '22px', color: 'var(--admin-color-tertiary)', fontWeight: 'bold' }}>{formatCurrency(totalInventoryValue)}</p>
      </div>
    </section>
  )
}

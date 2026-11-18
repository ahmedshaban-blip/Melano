import { formatCurrency, productImageUrlFallback } from '../../../../catalog/index.js'
import { ProductThumbCell } from './ProductThumbCell.jsx'

export function TopProductsTable({ topProducts, isLoading }) {
  return (
    <div className="table-controls-wrapper">
      <div className="controls-bar" style={{ padding: '20px 24px' }}>
        <div>
          <h4 style={{ margin: 0, fontSize: '16px', fontWeight: 'bold', color: 'var(--color-on-surface)' }}>المنتجات الأكثر مبيعاً وتحقيقاً للإيرادات</h4>
          <p style={{ margin: '4px 0 0 0', fontSize: '11px', color: 'var(--color-on-surface-variant)' }}>المنتجات الخمسة الأعلى أداءً الشرائي في الفترة المحددة</p>
        </div>
      </div>
      <div className="table-responsive">
        <table className="admin-data-table">
          <thead>
            <tr>
              <th>صورة المنتج</th>
              <th>الاسم</th>
              <th>الفئة</th>
              <th>الوحدات المباعة</th>
              <th>إجمالي المبيعات</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan="5" style={{ textAlign: 'center', padding: '24px', color: 'var(--color-on-surface-variant)' }}>جاري جمع المنتجات...</td>
              </tr>
            ) : topProducts.length === 0 ? (
              <tr>
                <td colSpan="5" style={{ textAlign: 'center', padding: '24px', color: 'var(--color-on-surface-variant)' }}>لا توجد مبيعات منتجات بعد.</td>
              </tr>
            ) : (
              topProducts.map((prod, idx) => (
                <tr key={idx}>
                  <ProductThumbCell src={prod.imageUrl || productImageUrlFallback()} alt={prod.title} />
                  <td data-label="__identity" style={{ fontWeight: '600' }}>{prod.title}</td>
                  <td data-label="الفئة">
                    <span style={{ padding: '4px 8px', borderRadius: 'var(--radius-sm)', fontSize: '11px', backgroundColor: 'var(--color-secondary-container)', color: 'var(--color-on-secondary-container)' }}>
                      {prod.category}
                    </span>
                  </td>
                  <td data-label="الوحدات المباعة" style={{ fontWeight: 'bold' }}>{prod.quantity} قطعة</td>
                  <td data-label="إجمالي المبيعات" style={{ color: 'var(--color-primary)', fontWeight: 'bold' }}>{formatCurrency(prod.revenue)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

import { formatCurrency, productImageUrlFallback } from '../../../../catalog/index.js'
import { ProductThumbCell } from './ProductThumbCell.jsx'

export function WishlistInsightsTable({ wishlistInsights, isLoading }) {
  return (
    <div className="table-controls-wrapper">
      <div className="controls-bar" style={{ padding: '20px 24px' }}>
        <div>
          <h4 style={{ margin: 0, fontSize: '16px', fontWeight: 'bold', color: 'var(--color-on-surface)' }}>مؤشرات الاهتمام والمفضلة (Wishlist Insights)</h4>
          <p style={{ margin: '4px 0 0 0', fontSize: '11px', color: 'var(--color-on-surface-variant)' }}>المنتجات الأكثر إضافة إلى المفضلة من العملاء – تساعد في قياس الاهتمام المستقبلي وإمداد المخازن</p>
        </div>
        <span className="material-symbols-outlined text-[20px]" style={{ color: 'var(--color-primary)' }}>insights</span>
      </div>
      <div className="table-responsive">
        <table className="admin-data-table">
          <thead>
            <tr>
              <th>صورة المنتج</th>
              <th>المنتج</th>
              <th>الفئة</th>
              <th>سعر القطعة</th>
              <th>مرات الإضافة للمفضلة</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan="5" style={{ textAlign: 'center', padding: '24px', color: 'var(--color-on-surface-variant)' }}>جاري تحليل المفضلة...</td>
              </tr>
            ) : wishlistInsights.length === 0 ? (
              <tr>
                <td colSpan="5" style={{ textAlign: 'center', padding: '24px', color: 'var(--color-on-surface-variant)' }}>لا توجد منتجات مضافة في المفضلة.</td>
              </tr>
            ) : (
              wishlistInsights.map((item, idx) => (
                <tr key={idx}>
                  <ProductThumbCell src={item.imageUrl || productImageUrlFallback()} alt={item.title} />
                  <td data-label="__identity" style={{ fontWeight: '600' }}>{item.title}</td>
                  <td data-label="الفئة">
                    <span style={{ padding: '4px 8px', borderRadius: 'var(--radius-sm)', fontSize: '11px', backgroundColor: 'var(--color-surface-variant)', color: 'var(--color-on-surface-variant)' }}>
                      {item.category}
                    </span>
                  </td>
                  <td data-label="سعر القطعة" style={{ fontWeight: '600' }}>{formatCurrency(item.price)}</td>
                  <td data-label="مرات الإضافة للمفضلة" style={{ fontWeight: 'bold', color: 'var(--pink-700, #b04b86)' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <span className="material-symbols-outlined text-[16px]">favorite</span>
                      {item.wishlistCount} مرة
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

import { formatCurrency, productImageUrlFallback } from '../../../catalog/index.js'
import { OptimizedImage } from '../../../../shared/ui/OptimizedImage.jsx'

export function AnalyticsTables({
  topProducts,
  wishlistInsights,
  topCustomers,
  isLoading,
}) {
  return (
    <section className="dashboard-details-grid" style={{ gridTemplateColumns: '1fr', gap: '24px', marginBottom: '24px' }}>
      {/* Table 1: Top Products */}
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
                    <td data-label="صورة المنتج" style={{ padding: '12px 24px' }}>
                      <div style={{ width: '42px', height: '50px', backgroundColor: 'var(--color-surface-container)', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
                        <OptimizedImage src={prod.imageUrl || productImageUrlFallback()} alt={prod.title} width="42" height="50" widths={[42, 84]} sizes="42px" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      </div>
                    </td>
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

      {/* Table 2: Wishlist insights */}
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
                    <td data-label="صورة المنتج" style={{ padding: '12px 24px' }}>
                      <div style={{ width: '42px', height: '50px', backgroundColor: 'var(--color-surface-container)', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
                        <OptimizedImage src={item.imageUrl || productImageUrlFallback()} alt={item.title} width="42" height="50" widths={[42, 84]} sizes="42px" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      </div>
                    </td>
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

      {/* Table 3: Top Customers */}
      <div className="table-controls-wrapper">
        <div className="controls-bar" style={{ padding: '20px 24px' }}>
          <div>
            <h4 style={{ margin: 0, fontSize: '16px', fontWeight: 'bold', color: 'var(--color-on-surface)' }}>قائمة كبار العملاء إنفاقاً (Top Buyers)</h4>
            <p style={{ margin: '4px 0 0 0', fontSize: '11px', color: 'var(--color-on-surface-variant)' }}>العملاء الخمسة الأكثر نشاطاً وإنفاقاً مالياً بالفترة</p>
          </div>
          <span className="material-symbols-outlined text-[20px]" style={{ color: 'var(--color-secondary)' }}>group</span>
        </div>
        <div className="table-responsive">
          <table className="admin-data-table">
            <thead>
              <tr>
                <th>اسم العميل</th>
                <th>البريد الإلكتروني</th>
                <th>الهاتف</th>
                <th>فئة الولاء</th>
                <th>عدد الطلبات</th>
                <th>إجمالي الإنفاق</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '24px', color: 'var(--color-on-surface-variant)' }}>جاري استخراج العملاء...</td>
                </tr>
              ) : topCustomers.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '24px', color: 'var(--color-on-surface-variant)' }}>لا توجد طلبات مسجلة للعملاء بعد.</td>
                </tr>
              ) : (
                topCustomers.map((cust, idx) => (
                  <tr key={idx}>
                    <td data-label="__identity" style={{ fontWeight: '600' }}>{cust.name}</td>
                    <td data-label="البريد الإلكتروني">{cust.email}</td>
                    <td data-label="الهاتف"><span dir="ltr">{cust.phone}</span></td>
                    <td data-label="فئة الولاء">
                      <span style={{
                        padding: '4px 8px',
                        borderRadius: 'var(--radius-sm)',
                        fontSize: '11px',
                        fontWeight: 'bold',
                        backgroundColor:
                          cust.loyaltyTier === 'ذهبي' || cust.loyaltyTier === 'Gold' ? 'rgba(var(--color-accent-rgb), 0.15)' :
                            cust.loyaltyTier === 'بلاتيني' || cust.loyaltyTier === 'Platinum' ? 'rgba(229, 228, 226, 0.3)' :
                              cust.loyaltyTier === 'فضي' || cust.loyaltyTier === 'Silver' ? 'rgba(192, 192, 192, 0.2)' : 'rgba(205, 127, 50, 0.15)',
                        color:
                          cust.loyaltyTier === 'ذهبي' || cust.loyaltyTier === 'Gold' ? 'var(--color-primary)' :
                            cust.loyaltyTier === 'بلاتيني' || cust.loyaltyTier === 'Platinum' ? 'var(--tier-gold, #735c00)' :
                              cust.loyaltyTier === 'فضي' || cust.loyaltyTier === 'Silver' ? 'var(--tier-silver, #524438)' : 'var(--tier-bronze, #7f7663)'
                      }}>
                        {cust.loyaltyTier}
                      </span>
                    </td>
                    <td data-label="عدد الطلبات" style={{ fontWeight: 'bold' }}>{cust.ordersCount} طلبات</td>
                    <td data-label="إجمالي الإنفاق" style={{ color: 'var(--color-primary)', fontWeight: 'bold' }}>{formatCurrency(cust.totalSpent)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}

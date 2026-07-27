import { formatCurrency } from '../../../../services/productService.js'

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
                    <td style={{ padding: '12px 24px' }}>
                      <div style={{ width: '42px', height: '50px', backgroundColor: 'var(--color-surface-container)', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
                        {prod.imageUrl ? (
                          <img src={prod.imageUrl} alt={prod.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : (
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', fontSize: '10px', color: 'var(--color-outline)' }}>مخفي</div>
                        )}
                      </div>
                    </td>
                    <td style={{ fontWeight: '600' }}>{prod.title}</td>
                    <td>
                      <span style={{ padding: '4px 8px', borderRadius: 'var(--radius-sm)', fontSize: '11px', backgroundColor: 'var(--color-secondary-container)', color: 'var(--color-on-secondary-container)' }}>
                        {prod.category}
                      </span>
                    </td>
                    <td style={{ fontWeight: 'bold' }}>{prod.quantity} قطعة</td>
                    <td style={{ color: 'var(--color-primary)', fontWeight: 'bold' }}>{formatCurrency(prod.revenue)}</td>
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
                    <td style={{ padding: '12px 24px' }}>
                      <div style={{ width: '42px', height: '50px', backgroundColor: 'var(--color-surface-container)', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
                        {item.imageUrl ? (
                          <img src={item.imageUrl} alt={item.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : (
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', fontSize: '10px', color: 'var(--color-outline)' }}>مخفي</div>
                        )}
                      </div>
                    </td>
                    <td style={{ fontWeight: '600' }}>{item.title}</td>
                    <td>
                      <span style={{ padding: '4px 8px', borderRadius: 'var(--radius-sm)', fontSize: '11px', backgroundColor: 'var(--color-surface-variant)', color: 'var(--color-on-surface-variant)' }}>
                        {item.category}
                      </span>
                    </td>
                    <td style={{ fontWeight: '600' }}>{formatCurrency(item.price)}</td>
                    <td style={{ fontWeight: 'bold', color: '#c2185b' }}>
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
                    <td style={{ fontWeight: '600' }}>{cust.name}</td>
                    <td>{cust.email}</td>
                    <td><span dir="ltr">{cust.phone}</span></td>
                    <td>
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
                            cust.loyaltyTier === 'بلاتيني' || cust.loyaltyTier === 'Platinum' ? '#4d4635' :
                              cust.loyaltyTier === 'فضي' || cust.loyaltyTier === 'Silver' ? '#524438' : '#7f7663'
                      }}>
                        {cust.loyaltyTier}
                      </span>
                    </td>
                    <td style={{ fontWeight: 'bold' }}>{cust.ordersCount} طلبات</td>
                    <td style={{ color: 'var(--color-primary)', fontWeight: 'bold' }}>{formatCurrency(cust.totalSpent)}</td>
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

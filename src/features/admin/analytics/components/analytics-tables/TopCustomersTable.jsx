import { formatCurrency } from '../../../../catalog/index.js'
import { getLoyaltyTierStyle } from './loyaltyTierStyles.js'

export function TopCustomersTable({ topCustomers, isLoading }) {
  return (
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
                    <span style={{ padding: '4px 8px', borderRadius: 'var(--radius-sm)', fontSize: '11px', fontWeight: 'bold', ...getLoyaltyTierStyle(cust.loyaltyTier) }}>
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
  )
}

import { InfiniteScrollPagination } from '../../../../shared/ui/InfiniteScrollPagination.jsx'
import { ClientRow } from './clients-table/ClientRow.jsx'

export function ClientsTable({
  loading,
  filteredClients,
  totalClients,
  formatSpent,
  onOpenDetails,
  onDeleteClient,
  page = 0,
  pageSize = 10,
  hasMore = false,
  onPageChange,
}) {
  const from = totalClients === 0 ? 0 : 1
  const to = page * pageSize + filteredClients.length
  return (
    <section className="table-controls-wrapper">
      <div className="controls-bar">
        <h3 className="font-headline-sm" style={{ margin: 0, fontSize: '20px', fontWeight: '600' }}>قائمة العملاء</h3>
      </div>
      <div className="table-responsive">
        <table className="admin-data-table">
          <thead>
            <tr>
              <th>العميل</th>
              <th>الهاتف</th>
              <th>عدد الطلبات</th>
              <th>إجمالي الإنفاق</th>
              <th>الحالة</th>
              <th style={{ textAlign: 'left' }}>الإجراءات</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', padding: '32px', color: 'var(--color-on-surface-variant)' }}>
                  <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '12px' }}>
                    <span className="material-symbols-outlined spin" style={{ color: 'var(--color-primary)' }}>sync</span>
                    <span>جاري تحميل العملاء من قاعدة البيانات...</span>
                  </div>
                </td>
              </tr>
            ) : filteredClients.length > 0 ? (
              filteredClients.map((client) => (
                <ClientRow
                  key={client.id}
                  client={client}
                  formatSpent={formatSpent}
                  onOpenDetails={onOpenDetails}
                  onDeleteClient={onDeleteClient}
                />
              ))
            ) : (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', padding: '32px', color: 'var(--color-on-surface-variant)' }}>
                  لم يتم العثور على أي عملاء مطبقين معايير البحث.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="pagination-bar">
        <p className="pagination-info">عرض {from} إلى {to} من {totalClients} عميل</p>
        <InfiniteScrollPagination
          visibleCount={filteredClients.length}
          totalCount={totalClients}
          onLoadMore={() => onPageChange && hasMore && onPageChange(page + 1)}
        />
      </div>
    </section>
  )
}

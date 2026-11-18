import { OrdersTableControls } from './orders-table/OrdersTableControls.jsx'
import { OrdersTableBody } from './orders-table/OrdersTableBody.jsx'
import { OrdersTablePagination } from './orders-table/OrdersTablePagination.jsx'

export function OrdersTable({
  isLoading,
  filteredOrders,
  totalOrders,
  statusFilter = 'all',
  setStatusFilter,
  statusChanged,
  onRowClicked,
  page = 0,
  pageSize = 10,
  hasMore = false,
  onPageChange,
}) {
  const from = totalOrders === 0 ? 0 : 1
  const to = page * pageSize + filteredOrders.length
  return (
    <section className="table-controls-wrapper">
      <OrdersTableControls totalOrders={totalOrders} statusFilter={statusFilter} setStatusFilter={setStatusFilter} />
      <div className="table-responsive">
        <table className="admin-data-table">
          <thead>
            <tr>
              <th>رقم الطلب</th>
              <th>العميل</th>
              <th>التاريخ</th>
              <th>الإجمالي</th>
              <th>الحالة</th>
              <th style={{ textAlign: 'left' }}>الإجراءات</th>
            </tr>
          </thead>
          <OrdersTableBody
            isLoading={isLoading}
            filteredOrders={filteredOrders}
            statusChanged={statusChanged}
            onRowClicked={onRowClicked}
          />
        </table>
      </div>

      <OrdersTablePagination
        from={from}
        to={to}
        totalOrders={totalOrders}
        filteredOrders={filteredOrders}
        page={page}
        hasMore={hasMore}
        onPageChange={onPageChange}
      />
    </section>
  )
}

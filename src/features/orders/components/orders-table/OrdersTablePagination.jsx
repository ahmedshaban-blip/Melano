import { InfiniteScrollPagination } from '../../../../shared/ui/InfiniteScrollPagination.jsx'

export function OrdersTablePagination({ from, to, totalOrders, filteredOrders, page, hasMore, onPageChange }) {
  return (
    <div className="pagination-bar">
      <p className="pagination-info">عرض {from} إلى {to} من {totalOrders} طلباً</p>
      <InfiniteScrollPagination
        visibleCount={filteredOrders.length}
        totalCount={totalOrders}
        onLoadMore={() => onPageChange && hasMore && onPageChange(page + 1)}
      />
    </div>
  )
}

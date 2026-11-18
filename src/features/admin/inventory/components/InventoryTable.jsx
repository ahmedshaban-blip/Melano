import { InfiniteScrollPagination } from '../../../../shared/ui/InfiniteScrollPagination.jsx'
import { InventoryTableRow } from './inventory-table/InventoryTableRow.jsx'

export function InventoryTable({
  isLoading,
  paginatedProducts,
  deletingProductId,
  resettingProductId,
  onDeleteProduct,
  onResetProductDiscount,
  onReapplyProductDiscount,
  onOpenQuickDiscount,
  sortedProductsCount,
  visibleCount,
  onLoadMore,
}) {
  const from = sortedProductsCount === 0 ? 0 : 1
  const to = Math.min(visibleCount, sortedProductsCount)

  return (
    <>
      <div className="table-responsive">
        <table className="admin-data-table">
          <thead>
            <tr>
              <th>المنتج</th>
              <th>السعر</th>
              <th>الخصم</th>
              <th>العلامة التجارية</th>
              <th>الفئة</th>
              <th>المخزون الحالي</th>
              <th>الحالة</th>
              <th style={{ textAlign: 'left' }}>إجراءات</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan="8" style={{ textAlign: 'center', padding: '32px', color: 'rgba(77, 70, 53, 0.5)' }}>
                  جاري تحميل المنتجات من قاعدة البيانات...
                </td>
              </tr>
            ) : paginatedProducts.length > 0 ? (
              paginatedProducts.map((prod) => (
                <InventoryTableRow
                  key={prod.id}
                  prod={prod}
                  deletingProductId={deletingProductId}
                  resettingProductId={resettingProductId}
                  onDeleteProduct={onDeleteProduct}
                  onResetProductDiscount={onResetProductDiscount}
                  onReapplyProductDiscount={onReapplyProductDiscount}
                  onOpenQuickDiscount={onOpenQuickDiscount}
                />
              ))
            ) : (
              <tr>
                <td colSpan="8" style={{ textAlign: 'center', padding: '32px', color: 'rgba(77, 70, 53, 0.5)' }}>
                  لم يتم العثور على أي منتجات مطابقة لعملية البحث.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {sortedProductsCount > 0 && (
        <div className="pagination-bar">
          <p className="pagination-info">
            عرض {from} إلى {to} من إجمالي {sortedProductsCount} منتج
          </p>
          <InfiniteScrollPagination
            visibleCount={visibleCount}
            totalCount={sortedProductsCount}
            onLoadMore={onLoadMore}
          />
        </div>
      )}
    </>
  )
}

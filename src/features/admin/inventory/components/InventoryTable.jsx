import { useNavigate } from 'react-router-dom'
import { productImageUrlFallback } from '../../../catalog/index.js'
import { OptimizedImage } from '../../../../shared/ui/OptimizedImage.jsx'
import { InfiniteScrollPagination } from '../../../../shared/ui/InfiniteScrollPagination.jsx'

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
  const navigate = useNavigate()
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
              paginatedProducts.map((prod) => {
                const hasDiscount = prod.originalPrice && prod.originalPrice > prod.priceRaw
                return (
                  <tr key={prod.id}>
                    <td data-label="__identity">
                      <div className="product-info-cell">
                        <OptimizedImage
                          className="product-table-img"
                          src={prod.imageUrl || productImageUrlFallback()}
                          alt={prod.title}
                          width="48"
                          height="60"
                          widths={[48, 96]}
                          sizes="48px"
                          containerStyle={{ width: '48px', height: '60px', flexShrink: 0 }}
                        />
                        <div>
                          <p className="product-name-txt">{prod.title}</p>
                        </div>
                      </div>
                    </td>
                    <td className="cell-price" data-label="السعر">
                      {prod.price}
                      {hasDiscount && (
                        <span style={{ display: 'block', fontSize: '11px', color: 'var(--color-outline)', textDecoration: 'line-through' }}>
                          {prod.originalPriceFormatted}
                        </span>
                      )}
                    </td>
                    <td data-label="الخصم">{prod.discount}</td>
                    <td data-label="العلامة التجارية">{prod.brand}</td>
                    <td data-label="الفئة">{prod.category}</td>
                    <td data-label="المخزون الحالي" style={{ fontWeight: '600', color: 'var(--color-on-surface)' }}>{prod.quantity} قطعة</td>
                    <td data-label="الحالة">
                      <span className={`status-badge-pill ${prod.status === 'متوفر'
                        ? 'badge-available'
                        : prod.status === 'مخزون منخفض'
                          ? 'badge-low-stock'
                          : 'badge-out-of-stock'
                        }`}>
                        {prod.status}
                      </span>
                    </td>
                    <td data-label="__actions">
                      <div className="action-icons-wrapper">
                        <button
                          className="edit-btn"
                          title="خصم سريع / تعديل السعر"
                          onClick={() => onOpenQuickDiscount(prod)}
                          style={{ color: 'var(--color-primary)', backgroundColor: 'var(--color-primary-container)' }}
                        >
                          <span className="material-symbols-outlined">sell</span>
                        </button>
                        {hasDiscount ? (
                          <button
                            className="edit-btn"
                            title="إلغاء الخصم وإعادة السعر الأصلي"
                            onClick={() => onResetProductDiscount(prod.id, prod.title, prod.originalPrice, prod.originalPriceFormatted, prod.priceRaw)}
                            disabled={resettingProductId === prod.id}
                            style={{ color: 'var(--color-primary)', backgroundColor: 'var(--color-primary-container)' }}
                          >
                            <span className="material-symbols-outlined">{resettingProductId === prod.id ? 'hourglass_empty' : 'restart_alt'}</span>
                          </button>
                        ) : prod.canReapplyDiscount ? (
                          <button
                            className="edit-btn"
                            title={`إعادة تطبيق الخصم السابق (${prod.previousDiscountPriceFormatted})`}
                            onClick={() => onReapplyProductDiscount(prod.id, prod.title, prod.previousDiscountPrice, prod.previousDiscountPriceFormatted, prod.price, prod.priceRaw)}
                            disabled={resettingProductId === prod.id}
                            style={{ color: 'var(--color-success, #1e7e34)', backgroundColor: 'var(--color-success-container, #dff0e2)' }}
                          >
                            <span className="material-symbols-outlined">{resettingProductId === prod.id ? 'hourglass_empty' : 'redo'}</span>
                          </button>
                        ) : null}
                        <button
                          className="edit-btn"
                          title="تعديل تفاصيل المنتج"
                          onClick={() => navigate(`/admin/inventory/${prod.id}/edit`)}
                        >
                          <span className="material-symbols-outlined">edit</span>
                        </button>
                        <button
                          className="delete-btn"
                          onClick={() => onDeleteProduct(prod.id, prod.title)}
                          disabled={deletingProductId === prod.id}
                        >
                          <span className="material-symbols-outlined">{deletingProductId === prod.id ? 'hourglass_empty' : 'delete'}</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })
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

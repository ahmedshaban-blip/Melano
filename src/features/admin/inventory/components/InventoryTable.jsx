import { useNavigate } from 'react-router-dom'
import { productImageUrlFallback } from '../../../catalog/index.js'
import { OptimizedImage } from '../../../../shared/ui/OptimizedImage.jsx'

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
  startIndex,
  endIndex,
  currentPage,
  setCurrentPage,
  totalPages,
}) {
  const navigate = useNavigate()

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
            عرض {startIndex + 1} إلى {Math.min(endIndex, sortedProductsCount)} من إجمالي {sortedProductsCount} منتج
          </p>
          <div className="pagination-controls">
            <button
              className="page-btn"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(prev => prev - 1)}
            >
              السابق
            </button>

            {Array.from({ length: totalPages }, (_, index) => {
              const pageNum = index + 1
              return (
                <button
                  key={pageNum}
                  className={`page-btn ${currentPage === pageNum ? 'active-page' : ''}`}
                  onClick={() => setCurrentPage(pageNum)}
                >
                  {pageNum}
                </button>
              )
            })}

            <button
              className="page-btn"
              disabled={currentPage === totalPages || totalPages === 0}
              onClick={() => setCurrentPage(prev => prev + 1)}
            >
              التالي
            </button>
          </div>
        </div>
      )}
    </>
  )
}

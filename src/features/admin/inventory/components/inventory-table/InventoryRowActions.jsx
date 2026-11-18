import { useNavigate } from 'react-router-dom'

export function InventoryRowActions({
  prod,
  hasDiscount,
  deletingProductId,
  resettingProductId,
  onDeleteProduct,
  onResetProductDiscount,
  onReapplyProductDiscount,
  onOpenQuickDiscount,
}) {
  const navigate = useNavigate()

  return (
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
  )
}

import { InventoryProductCell } from './InventoryProductCell.jsx'
import { InventoryStatusBadge } from './InventoryStatusBadge.jsx'
import { InventoryRowActions } from './InventoryRowActions.jsx'

export function InventoryTableRow({
  prod,
  deletingProductId,
  resettingProductId,
  onDeleteProduct,
  onResetProductDiscount,
  onReapplyProductDiscount,
  onOpenQuickDiscount,
}) {
  const hasDiscount = prod.originalPrice && prod.originalPrice > prod.priceRaw

  return (
    <tr>
      <InventoryProductCell product={prod} />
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
        <InventoryStatusBadge status={prod.status} />
      </td>
      <InventoryRowActions
        prod={prod}
        hasDiscount={hasDiscount}
        deletingProductId={deletingProductId}
        resettingProductId={resettingProductId}
        onDeleteProduct={onDeleteProduct}
        onResetProductDiscount={onResetProductDiscount}
        onReapplyProductDiscount={onReapplyProductDiscount}
        onOpenQuickDiscount={onOpenQuickDiscount}
      />
    </tr>
  )
}

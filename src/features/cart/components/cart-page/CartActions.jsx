import { Link } from 'react-router-dom'

export function CartActions({ selectedCount, onSelectAll, onClearSelection }) {
  return (
    <div className="shopping-cart-actions">
      <Link to="/collection">
        <span aria-hidden="true">→</span>
        مواصلة التسوق
      </Link>
      <button type="button" onClick={onSelectAll}>
        <span aria-hidden="true">☑</span>
        تحديد الكل
      </button>
      {selectedCount > 0 ? (
        <button type="button" onClick={onClearSelection}>
          <span aria-hidden="true">↺</span>
          إلغاء التحديد ({selectedCount})
        </button>
      ) : null}
    </div>
  )
}

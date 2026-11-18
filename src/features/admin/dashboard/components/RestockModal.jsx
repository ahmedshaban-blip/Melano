import { useRestockAmountState } from './restock/useRestockAmountState.js'
import { RestockDrawerHeader } from './restock/RestockDrawerHeader.jsx'
import { ProductHeaderCard } from './restock/ProductHeaderCard.jsx'
import { RestockCurrentQuantity } from './restock/RestockCurrentQuantity.jsx'
import { DirectTotalOption } from './restock/DirectTotalOption.jsx'
import { AdditiveAmountControl } from './restock/AdditiveAmountControl.jsx'
import { QuickAddButtons } from './restock/QuickAddButtons.jsx'
import { RestockSummary } from './restock/RestockSummary.jsx'

export function RestockModal({ product, restockAmount, setRestockAmount, isUpdatingStock, stockError, onClose, onSaveStock }) {
  const { currentQty, totalTargetQty, handleTotalQtyChange, handleAdditiveInput, decrement, increment, setTargetFromAmount } =
    useRestockAmountState(product, restockAmount, setRestockAmount)

  if (!product) return null

  return (
    <>
      <div
        className={`product-drawer-overlay ${product ? 'show' : ''}`}
        onClick={onClose}
      ></div>
      <div
        className={`product-drawer-container ${product ? 'show' : ''}`}
        style={{ maxWidth: '490px' }}
      >
        <RestockDrawerHeader onClose={onClose} />

        <div className="drawer-body" style={{ direction: 'rtl' }}>
          {/* Product Header Card */}
          <ProductHeaderCard product={product} />

          <RestockCurrentQuantity currentQty={currentQty} />

          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginBottom: '24px' }}>
            {/* Option 1: Direct Total Target Quantity */}
            <DirectTotalOption totalTargetQty={totalTargetQty} onTotalChange={handleTotalQtyChange} />

            {/* Option 2: Additive Step Amount */}
            <AdditiveAmountControl
              restockAmount={restockAmount}
              onAmountChange={handleAdditiveInput}
              onDecrement={decrement}
              onIncrement={increment}
            />

            {/* Quick Add Buttons */}
            <QuickAddButtons restockAmount={restockAmount} onQuickAdd={setTargetFromAmount} />

            {/* Final Target Summary */}
            <RestockSummary currentQty={currentQty} restockAmount={restockAmount} stockError={stockError} />
          </div>
        </div>

        <div className="drawer-footer" style={{ borderTop: '1px solid rgba(210, 121, 175, 0.25)' }}>
          <button className="cancel-btn" onClick={onClose} disabled={isUpdatingStock}>
            إلغاء
          </button>
          <button className="submit-btn" onClick={onSaveStock} disabled={isUpdatingStock}>
            {isUpdatingStock ? 'جاري التحديث...' : 'تأكيد وحفظ كمية المخزون'}
          </button>
        </div>
      </div>
    </>
  )
}

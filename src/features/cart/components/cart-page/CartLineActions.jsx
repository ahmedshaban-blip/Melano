import { QuantityStepper } from '../../../../shared/ui/FormFields.jsx'
import { formatCurrency } from '../../../catalog/index.js'

export function CartLineActions({ cartLineId, quantity, unitPrice, onQuantityChange }) {
  return (
    <div className="shopping-cart-line__actions">
      <QuantityStepper
        quantity={quantity}
        onDecrease={() => onQuantityChange(cartLineId, quantity - 1)}
        onIncrease={() => onQuantityChange(cartLineId, quantity + 1)}
        onChange={(val) => onQuantityChange(cartLineId, val)}
      />
      <div className="shopping-cart-line__prices-block">
        <span className="shopping-cart-line__unit-price">{formatCurrency(unitPrice)}</span>
        {quantity > 1 ? (
          <small className="shopping-cart-line__line-total">
            {`الإجمالي ${formatCurrency(unitPrice * quantity)}`}
          </small>
        ) : null}
      </div>
    </div>
  )
}

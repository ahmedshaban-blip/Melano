import { useSeo } from '../../../shared/hooks/useSeo.js'
import { useCart } from '../store/CartContext.jsx'
import { Toast } from '../../../shared/ui/Toast.jsx'
import { CartHeader } from '../components/cart-page/CartHeader.jsx'
import { CartTableHeader } from '../components/cart-page/CartTableHeader.jsx'
import { CartLine } from '../components/cart-page/CartLine.jsx'
import { CartActions } from '../components/cart-page/CartActions.jsx'
import { CartSummary } from '../components/cart-page/CartSummary.jsx'
import { EmptyCartState } from '../components/cart-page/EmptyCartState.jsx'
import { CartLoadingSkeleton } from '../components/cart-page/CartLoadingSkeleton.jsx'

export default function CartPage() {
  useSeo({
    title: 'حقيبة التسوق',
    noindex: true,
  })
  const {
    cartItems,
    selectedIds,
    selectedItems,
    isLoadingCart,
    cartError,
    cartErrorKey,
    shippingFee,
    updateQuantity,
    removeItem,
    toggleSelection,
    selectAll,
    clearSelection,
  } = useCart()

  return (
    <>
      <section className="shopping-cart-page app-container">
        <CartHeader />
        {isLoadingCart ? <CartLoadingSkeleton /> : null}
        {/* A stock/quantity error has to be seen from wherever the shopper is
            looking. This used to be a plain paragraph at the TOP of the page, so
            on a phone the `+` button on a card further down raised a message
            that rendered off-screen above it — the tap looked like it did
            nothing. The shared Toast is fixed-position, so the message is
            visible regardless of scroll. */}
        <Toast type="error" message={cartError} showKey={cartErrorKey} />
        {!isLoadingCart && cartItems.length === 0 ? <EmptyCartState /> : null}
        {!isLoadingCart && cartItems.length > 0 ? (
          <div className="shopping-cart-layout">
            <section className="shopping-cart-lines" aria-label="منتجات الحقيبة">
              <CartTableHeader />
              {cartItems.map((cartLine) => (
                <CartLine
                  key={cartLine.id}
                  cartLine={cartLine}
                  isSelected={selectedIds.has(cartLine.id)}
                  onSelect={toggleSelection}
                  onRemove={removeItem}
                  onQuantityChange={updateQuantity}
                />
              ))}
              <CartActions
                selectedCount={selectedIds.size}
                onSelectAll={selectAll}
                onClearSelection={clearSelection}
              />
            </section>
            <CartSummary
              selectedItems={selectedItems}
              selectedCount={selectedIds.size}
              shippingCost={shippingFee}
            />
          </div>
        ) : null}
      </section>
    </>
  )
}

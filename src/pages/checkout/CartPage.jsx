import { PrimaryButton } from '../../components/common/Button.jsx'
import { QuantityStepper } from '../../components/common/FormFields.jsx'
import { SectionHeader } from '../../components/common/SectionHeader.jsx'
import { CheckoutLayout } from '../../components/layout/CheckoutLayout.jsx'
import { cartItems } from '../../data/orders.js'

export default function CartPage() {
  return (
    <CheckoutLayout step="السلة">
      <SectionHeader eyebrow="Checkout" title="سلة التسوق" description="مراجعة المنتجات قبل بيانات الشحن." />
      <div className="stack-list">
        {cartItems.map((cartLine) => (
          <article className="surface-card cart-line" key={cartLine.id}>
            <img
              className="cart-line__image"
              src={cartLine.product.imageUrl}
              alt={cartLine.product.imageAlt}
              loading="lazy"
            />
            <div className="cart-line__content">
              <span className="eyebrow-label">{cartLine.product.brand}</span>
              <h2>{cartLine.product.title}</h2>
              <QuantityStepper quantity={cartLine.quantity} />
            </div>
          </article>
        ))}
      </div>
      <PrimaryButton>متابعة للشحن</PrimaryButton>
    </CheckoutLayout>
  )
}

import { formatCurrency, productImageUrlFallback } from '../../../catalog/index.js'
import { OptimizedImage } from '../../../../shared/ui/OptimizedImage.jsx'

export function OrderSummaryItems({ activeItems }) {
  return (
    <div className="payment-summary__items">
      {activeItems.map((cartLine) => (
        <article className="payment-summary-item" key={cartLine.id}>
          <div className="payment-summary-item__image">
            <OptimizedImage src={cartLine.product.imageUrl || productImageUrlFallback()} alt={cartLine.product.imageAlt} width="80" height="96" widths={[80, 160]} sizes="80px" />
          </div>
          <div>
            <h3>{cartLine.product.title}</h3>
            <p>{cartLine.detail}</p>
            <strong>{formatCurrency(cartLine.product.price * cartLine.quantity)}</strong>
          </div>
        </article>
      ))}
    </div>
  )
}

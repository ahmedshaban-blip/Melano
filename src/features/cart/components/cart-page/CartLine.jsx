import { Link, useNavigate } from 'react-router-dom'
import { productImageUrlFallback } from '../../../catalog/index.js'
import { OptimizedImage } from '../../../../shared/ui/OptimizedImage.jsx'
import { productUrlPath } from '../../../../shared/utils/productSlug.js'
import { CartLineActions } from './CartLineActions.jsx'
import { CartLineRemoveButton } from './CartLineRemoveButton.jsx'

export function CartLine({ cartLine, isSelected, onSelect, onRemove, onQuantityChange }) {
  const { product, quantity } = cartLine
  const secondaryText = product.brand || cartLine.detail
  const navigate = useNavigate()

  // Tapping the tile opens the product, matching the catalogue card. The guard
  // is what makes that safe here: this tile is full of controls (the selection
  // checkbox, the quantity stepper, the remove button), so a click that landed
  // on any button, link or input must not also navigate.
  const handleCardClick = (event) => {
    if (event.target.closest('button') || event.target.closest('a') || event.target.closest('input')) {
      return
    }
    navigate(productUrlPath(product))
  }

  return (
    <article
      className={`shopping-cart-line${isSelected ? ' shopping-cart-line--selected' : ''}`}
      onClick={handleCardClick}
    >
      <label className="shopping-cart-line__select">
        <input
          type="checkbox"
          checked={isSelected}
          onChange={() => onSelect(cartLine.id)}
        />
        <span className="shopping-cart-line__checkbox" aria-hidden="true" />
        <span className="visually-hidden">{`تحديد ${product.title}`}</span>
      </label>

      <div className="shopping-cart-line__image-frame">
        <Link to={productUrlPath(product)} style={{ display: 'block', width: '100%', height: '100%' }}>
          <OptimizedImage className="shopping-cart-line__image" src={product.imageUrl || productImageUrlFallback()} alt={product.imageAlt} width="88" height="110" widths={[88, 176]} sizes="(max-width: 640px) 45vw, 88px" />
        </Link>
      </div>

      <div className="shopping-cart-line__content">
        <div className="shopping-cart-line__details">
          <h2>
            <Link to={productUrlPath(product)} style={{ color: 'inherit', textDecoration: 'none' }}>
              {product.title}
            </Link>
          </h2>
          {secondaryText ? (
            <p className="shopping-cart-line__detail-text">{secondaryText}</p>
          ) : null}
        </div>

        <CartLineActions
          cartLineId={cartLine.id}
          quantity={quantity}
          unitPrice={product.price}
          onQuantityChange={onQuantityChange}
        />
      </div>

      <CartLineRemoveButton productTitle={product.title} onRemove={() => onRemove(cartLine.id)} />
    </article>
  )
}

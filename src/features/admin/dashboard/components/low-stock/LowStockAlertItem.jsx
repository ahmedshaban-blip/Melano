import { productImageUrlFallback } from '../../../../catalog/index.js'
import { OptimizedImage } from '../../../../../shared/ui/OptimizedImage.jsx'
import { Link } from 'react-router-dom'

const EDIT_BUTTON_STYLE = {
  padding: '4px 10px',
  backgroundColor: 'var(--gold-100, rgba(210, 121, 175, 0.15))',
  color: 'var(--gold-600, #735c00)',
  borderRadius: '6px',
  fontSize: '11px',
  fontWeight: '600',
  flexShrink: 0
}

export function LowStockAlertItem({ item, onSelectProduct }) {
  return (
    <div
      style={{
        backgroundColor: 'rgba(0, 0, 0, 0.25)',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        borderRadius: '10px',
        padding: '12px',
        display: 'flex',
        alignItems: 'center',
        gap: '12px'
      }}
    >
      <OptimizedImage
        src={item.imageUrl || productImageUrlFallback()}
        alt={item.title}
        width="44"
        height="44"
        widths={[44, 88]}
        sizes="44px"
        containerStyle={{ width: '44px', height: '44px', flexShrink: 0, borderRadius: '8px' }}
        style={{ width: '100%', height: '100%', borderRadius: '8px', objectFit: 'cover' }}
      />
      <div style={{ flexGrow: 1, minWidth: 0 }}>
        <h4 style={{ margin: '0 0 2px 0', fontSize: '13px', fontWeight: '600', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {item.title}
        </h4>
        <p style={{ margin: 0, fontSize: '11px', color: item.severity === 'danger' ? 'var(--color-danger, #ba1a1a)' : 'var(--color-warning, #9a6b00)' }}>
          {item.message}
        </p>
      </div>
      {onSelectProduct ? (
        <button
          type="button"
          onClick={() => onSelectProduct(item)}
          style={{ ...EDIT_BUTTON_STYLE, border: '1px solid var(--gold-600, #735c00)', cursor: 'pointer' }}
        >
          تعديل
        </button>
      ) : (
        <Link
          to={`/admin/inventory/${item.productId}/edit`}
          style={{ ...EDIT_BUTTON_STYLE, textDecoration: 'none' }}
        >
          تعديل
        </Link>
      )}
    </div>
  )
}

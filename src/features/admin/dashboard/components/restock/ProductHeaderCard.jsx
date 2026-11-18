import { productImageUrlFallback } from '../../../../catalog/index.js'
import { OptimizedImage } from '../../../../../shared/ui/OptimizedImage.jsx'

export function ProductHeaderCard({ product }) {
  return (
    <div style={{ display: 'flex', gap: '16px', alignItems: 'center', marginBottom: '24px', backgroundColor: 'var(--color-surface-container-low)', padding: '16px', borderRadius: 'var(--radius-lg)' }}>
      <OptimizedImage
        src={product.imageUrl || productImageUrlFallback()}
        alt={product.title}
        width="64"
        height="80"
        widths={[64, 128]}
        sizes="64px"
        containerStyle={{ width: '64px', height: '80px', flexShrink: 0, borderRadius: 'var(--radius-md)' }}
        style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 'var(--radius-md)' }}
      />
      <div>
        <h4 className="font-headline-xs" style={{ fontSize: '18px', fontWeight: 'bold', margin: 0, color: 'var(--color-primary)' }}>{product.title}</h4>
        <span className={`stock-status-badge ${product.statusClass}`} style={{ marginTop: '8px', display: 'inline-block' }}>{product.status}</span>
      </div>
    </div>
  )
}

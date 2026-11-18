import { productImageUrlFallback } from '../../../../catalog/index.js'
import { OptimizedImage } from '../../../../../shared/ui/OptimizedImage.jsx'

export function NotificationItem({ item, onClick }) {
  return (
    <div
      style={{
        padding: '10px 16px',
        borderBottom: '1px solid rgba(255,255,255,0.05)',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        transition: 'background-color 150ms ease',
      }}
      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.04)')}
      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
    >
      <OptimizedImage
        src={item.imageUrl || productImageUrlFallback()}
        alt={item.title}
        width="40"
        height="40"
        widths={[40, 80]}
        sizes="40px"
        containerStyle={{ width: '40px', height: '40px', borderRadius: '8px', flexShrink: 0 }}
        style={{ width: '100%', height: '100%', borderRadius: '8px', objectFit: 'cover' }}
      />
      <div style={{ flexGrow: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '2px' }}>
          <span
            style={{
              display: 'inline-block',
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              backgroundColor: item.severity === 'danger' ? 'var(--color-danger, #ba1a1a)' : 'var(--color-warning, #9a6b00)',
            }}
          />
          <span style={{ fontWeight: '600', fontSize: '13px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {item.title}
          </span>
        </div>
        <p style={{ margin: 0, fontSize: '11px', color: 'rgba(255,255,255,0.65)' }}>
          {item.message}
        </p>
      </div>
      <button
        type="button"
        onClick={() => onClick(item)}
        style={{
          padding: '4px 10px',
          backgroundColor: 'var(--gold-100, rgba(210, 121, 175, 0.15))',
          color: 'var(--gold-600, #735c00)',
          border: '1px solid var(--gold-600, #735c00)',
          borderRadius: '6px',
          fontSize: '11px',
          fontWeight: '600',
          cursor: 'pointer',
          flexShrink: 0,
        }}
      >
        تعديل
      </button>
    </div>
  )
}

import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { fetchStockNotifications } from '../../notifications/index.js'
import { productImageUrlFallback } from '../../../catalog/index.js'
import { OptimizedImage } from '../../../../shared/ui/OptimizedImage.jsx'

export function AdminLowStockAlertCard({ onSelectProduct }) {
  const [stockData, setStockData] = useState({ notifications: [], totalAlerts: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      setLoading(true)
      const res = await fetchStockNotifications()
      setStockData(res)
      setLoading(false)
    }
    load()
  }, [])

  if (loading || stockData.totalAlerts === 0) return null

  return (
    <div
      style={{
        backgroundColor: 'var(--pink-900, #471936)',
        border: '1px solid rgba(239, 68, 68, 0.3)',
        borderRadius: '16px',
        padding: '20px',
        marginBottom: '24px',
        color: 'var(--pink-50, #fdf0f7)',
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.2)',
        direction: 'rtl'
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span className="material-symbols-outlined" style={{ color: 'var(--color-danger, #ba1a1a)', fontSize: '24px' }}>warning</span>
          <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 'bold', color: 'var(--color-danger-container, #ffdad6)' }}>
            تنبيه حرج للمخزون ({stockData.totalAlerts} منتج يحتاج انتباهك)
          </h3>
        </div>
        <Link
          to="/admin/inventory"
          style={{
            color: 'var(--gold-600, #735c00)',
            fontSize: '13px',
            fontWeight: '600',
            textDecoration: 'none',
            display: 'flex',
            alignItems: 'center',
            gap: '4px'
          }}
        >
          إدارة المخزون
          <span className="material-symbols-outlined text-[16px]">arrow_left</span>
        </Link>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '12px', marginTop: '14px' }}>
        {stockData.notifications.slice(0, 3).map((item) => (
          <div
            key={item.id}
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
                style={{
                  padding: '4px 10px',
                  backgroundColor: 'var(--gold-100, rgba(210, 121, 175, 0.15))',
                  color: 'var(--gold-600, #735c00)',
                  border: '1px solid var(--gold-600, #735c00)',
                  borderRadius: '6px',
                  fontSize: '11px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  flexShrink: 0
                }}
              >
                تعديل
              </button>
            ) : (
              <Link
                to={`/admin/inventory/${item.productId}/edit`}
                style={{
                  padding: '4px 10px',
                  backgroundColor: 'var(--gold-100, rgba(210, 121, 175, 0.15))',
                  color: 'var(--gold-600, #735c00)',
                  borderRadius: '6px',
                  fontSize: '11px',
                  fontWeight: '600',
                  textDecoration: 'none',
                  flexShrink: 0
                }}
              >
                تعديل
              </Link>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

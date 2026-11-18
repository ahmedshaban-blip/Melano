import { useEffect, useState } from 'react'
import { fetchStockNotifications } from '../../notifications/index.js'
import { LowStockAlertHeader } from './low-stock/LowStockAlertHeader.jsx'
import { LowStockAlertItem } from './low-stock/LowStockAlertItem.jsx'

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
      <LowStockAlertHeader totalAlerts={stockData.totalAlerts} />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '12px', marginTop: '14px' }}>
        {stockData.notifications.slice(0, 3).map((item) => (
          <LowStockAlertItem key={item.id} item={item} onSelectProduct={onSelectProduct} />
        ))}
      </div>
    </div>
  )
}

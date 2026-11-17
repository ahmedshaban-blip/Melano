import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { searchCatalog, SEARCH_DEBOUNCE_MS } from '../../../search/index.js'
import { normalizeArabic } from '../../../catalog/index.js'

const STATIC_NAVIGATION = [
  { type: 'nav', title: 'لوحة القيادة', icon: 'dashboard', path: '/admin' },
  { type: 'nav', title: 'إدارة المخزون', icon: 'inventory_2', path: '/admin/inventory' },
  { type: 'nav', title: 'إضافة منتج جديد', icon: 'add_box', path: '/admin/inventory/add' },
  { type: 'nav', title: 'إدارة الطلبات', icon: 'receipt_long', path: '/admin/orders' },
  { type: 'nav', title: 'إدارة العملاء', icon: 'group', path: '/admin/clients' },
  { type: 'nav', title: 'التحليلات والتقارير', icon: 'trending_up', path: '/admin/analytics' },
  { type: 'nav', title: 'طلبات التوفر والبحث', icon: 'manage_search', path: '/admin/search-insights' },
]

export function AdminCommandPalette({ isOpen, onClose }) {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState([])
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [prevIsOpen, setPrevIsOpen] = useState(isOpen)
  const inputRef = useRef(null)

  if (isOpen !== prevIsOpen) {
    setPrevIsOpen(isOpen)
    if (isOpen) {
      setQuery('')
      setSelectedIndex(0)
    }
  }

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => inputRef.current?.focus(), 50)
      return () => clearTimeout(timer)
    }
  }, [isOpen])

  useEffect(() => {
    let isMounted = true

    async function executeSearch() {
      const trimmed = query.trim()
      if (!trimmed) {
        setResults(STATIC_NAVIGATION)
        return
      }

      setLoading(true)
      const normalized = normalizeArabic(trimmed)

      // Filter static navigation first
      const navMatches = STATIC_NAVIGATION.filter(item =>
        normalizeArabic(item.title).includes(normalized)
      )

      try {
        const { products, orders, customers: clients } = await searchCatalog(trimmed, { limit: 4 })

        if (!isMounted) return

        const productMatches = (products || []).map(p => ({
          type: 'product',
          title: p.title,
          subtitle: `براند: ${p.brand || 'ميلانو'} - ${p.price} ج.م`,
          icon: 'inventory',
          path: `/admin/inventory/${p.id}/edit`
        }))

        const orderMatches = (orders || []).map(o => {
          const num = o.order_number || (o.id ? o.id.slice(0, 8) : '')
          return {
            type: 'order',
            title: `طلب #${num}`,
            subtitle: `العميل: ${o.customers?.full_name || 'زائر'} | ${o.status || 'جديد'} | ${o.total_amount || 0} ج.م`,
            icon: 'shopping_bag',
            path: `/admin/orders?orderId=${o.id}&orderNumber=${encodeURIComponent(num)}`
          }
        })

        const clientMatches = (clients || []).map(c => ({
          type: 'client',
          title: c.full_name || 'عميل',
          subtitle: `هاتف: ${c.phone || 'غير مسجل'} ${c.email ? '| ' + c.email : ''}`,
          icon: 'person',
          path: `/admin/clients`
        }))

        setResults([
          ...navMatches,
          ...productMatches,
          ...orderMatches,
          ...clientMatches
        ])
      } catch (err) {
        console.error('Error in command palette search:', err)
        if (isMounted) setResults(navMatches)
      } finally {
        if (isMounted) setLoading(false)
      }
    }

    const timer = setTimeout(executeSearch, SEARCH_DEBOUNCE_MS)
    return () => {
      isMounted = false
      clearTimeout(timer)
    }
  }, [query])

  const handleSelect = (item) => {
    if (!item) return
    onClose()
    navigate(item.path)
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      onClose()
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSelectedIndex((prev) => (prev + 1) % Math.max(1, results.length))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSelectedIndex((prev) => (prev - 1 + results.length) % Math.max(1, results.length))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (results[selectedIndex]) {
        handleSelect(results[selectedIndex])
      }
    }
  }

  if (!isOpen) return null

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.65)',
        backdropFilter: 'blur(4px)',
        zIndex: 2000,
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        paddingTop: '10vh',
        direction: 'rtl'
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: '90%',
          maxWidth: '640px',
          backgroundColor: '#1c1921',
          border: '1px solid rgba(255, 255, 255, 0.15)',
          borderRadius: '16px',
          boxShadow: '0 20px 50px rgba(0, 0, 0, 0.6)',
          overflow: 'hidden',
          color: '#ffffff'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '16px 20px',
            borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
            backgroundColor: 'rgba(255, 255, 255, 0.03)'
          }}
        >
          <span className="material-symbols-outlined" style={{ color: 'var(--gold-400, #d4af37)', fontSize: '24px' }}>search</span>
          <input
            ref={inputRef}
            type="text"
            placeholder="ابحث عن صفحة، منتج، طلب، أو عميل... (Esc للإغلاق)"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            style={{
              flexGrow: 1,
              background: 'transparent',
              border: 'none',
              outline: 'none',
              color: '#ffffff',
              fontSize: '16px',
              fontWeight: '500',
              fontFamily: 'inherit'
            }}
          />
          {loading && (
            <span className="material-symbols-outlined animate-spin" style={{ color: 'rgba(255,255,255,0.4)', fontSize: '20px' }}>
              progress_activity
            </span>
          )}
          <kbd
            className="command-palette__esc"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.1)',
              color: 'rgba(255, 255, 255, 0.6)',
              fontSize: '11px',
              padding: '3px 8px',
              borderRadius: '6px',
              fontWeight: '600'
            }}
          >
            ESC
          </kbd>
        </div>

        {/* Results List */}
        <div style={{ maxHeight: '380px', overflowY: 'auto', padding: '8px 0' }}>
          {results.length === 0 ? (
            <div style={{ padding: '32px 20px', textAlign: 'center', color: 'rgba(255,255,255,0.5)', fontSize: '14px' }}>
              لا توجد نتائج مطابقة لـ "{query}"
            </div>
          ) : (
            results.map((item, idx) => {
              const isSelected = idx === selectedIndex
              return (
                <div
                  key={`${item.type}-${item.title}-${idx}`}
                  onClick={() => handleSelect(item)}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  style={{
                    padding: '12px 20px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    cursor: 'pointer',
                    backgroundColor: isSelected ? 'rgba(210, 121, 175, 0.15)' : 'transparent',
                    borderRight: isSelected ? '3px solid var(--gold-400, #d4af37)' : '3px solid transparent',
                    transition: 'all 120ms ease'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <span
                      className="material-symbols-outlined"
                      style={{
                        color: isSelected ? 'var(--gold-400, #d4af37)' : 'rgba(255, 255, 255, 0.6)',
                        fontSize: '22px'
                      }}
                    >
                      {item.icon}
                    </span>
                    <div>
                      <div style={{ fontWeight: isSelected ? '700' : '500', fontSize: '14px', color: '#ffffff' }}>
                        {item.title}
                      </div>
                      {item.subtitle && (
                        <div style={{ fontSize: '12px', color: 'rgba(255, 255, 255, 0.5)', marginTop: '2px' }}>
                          {item.subtitle}
                        </div>
                      )}
                    </div>
                  </div>

                  <span
                    className="material-symbols-outlined"
                    style={{
                      fontSize: '18px',
                      color: isSelected ? 'var(--gold-400, #d4af37)' : 'transparent'
                    }}
                  >
                    subdirectory_arrow_left
                  </span>
                </div>
              )
            })
          )}
        </div>

        {/* Footer shortcuts hint */}
        <div
          className="command-palette__shortcuts"
          style={{
            padding: '10px 20px',
            borderTop: '1px solid rgba(255, 255, 255, 0.08)',
            backgroundColor: 'rgba(0, 0, 0, 0.25)',
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
            fontSize: '11px',
            color: 'rgba(255, 255, 255, 0.45)'
          }}
        >
          <span><kbd style={{ background: 'rgba(255,255,255,0.1)', padding: '2px 4px', borderRadius: '4px' }}>↑</kbd> <kbd style={{ background: 'rgba(255,255,255,0.1)', padding: '2px 4px', borderRadius: '4px' }}>↓</kbd> للتنقل</span>
          <span><kbd style={{ background: 'rgba(255,255,255,0.1)', padding: '2px 4px', borderRadius: '4px' }}>Enter</kbd> للانتخاب</span>
          <span><kbd style={{ background: 'rgba(255,255,255,0.1)', padding: '2px 4px', borderRadius: '4px' }}>Ctrl + K</kbd> لفتح التوجيه السريع</span>
        </div>
      </div>
    </div>
  )
}

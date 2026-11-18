export function CommandPaletteResults({ results, query, selectedIndex, setSelectedIndex, onSelect }) {
  return (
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
              onClick={() => onSelect(item)}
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
  )
}

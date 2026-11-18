export function CommandPaletteSearchBar({ inputRef, query, setQuery, onKeyDown, loading }) {
  return (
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
        onKeyDown={onKeyDown}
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
  )
}

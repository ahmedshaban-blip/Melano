export function CommandPaletteShortcuts() {
  return (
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
  )
}

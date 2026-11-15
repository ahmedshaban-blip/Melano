import { AdminNotificationBell } from '../../../../features/admin/notifications/index.js'

export function AdminContentHeader({ resolvedTitle, onOpenCommandPalette, onNotificationClick }) {
  return (
    <header className="admin-content-header">
      <div>
        {resolvedTitle && (
          <>
            <span className="eyebrow-label" style={{ fontSize: '12px', display: 'block', marginBottom: '4px' }}>إدارة المتجر</span>
            <h2 style={{ fontSize: '24px', fontWeight: 'bold', margin: 0 }}>{resolvedTitle}</h2>
          </>
        )}
      </div>

      <div className="admin-content-header__actions">
        <button
          type="button"
          className="admin-search-trigger"
          onClick={onOpenCommandPalette}
          aria-label="البحث الشامل والتوجيه السريع"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '9px 18px',
            background: 'linear-gradient(135deg, #FAF4EB 0%, #F3E8D8 100%)',
            border: '1px solid rgba(115, 92, 0, 0.22)',
            borderRadius: '28px',
            color: '#2B2118',
            fontSize: '13px',
            fontWeight: '600',
            cursor: 'pointer',
            boxShadow: '0 2px 8px rgba(115, 92, 0, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.9)',
            transition: 'all 150ms ease'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = '#735C00'
            e.currentTarget.style.boxShadow = '0 4px 12px rgba(115, 92, 0, 0.15)'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = 'rgba(115, 92, 0, 0.22)'
            e.currentTarget.style.boxShadow = '0 2px 8px rgba(115, 92, 0, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.9)'
          }}
        >
          <span className="material-symbols-outlined" style={{ fontSize: '20px', color: '#735C00', fontWeight: '600' }}>search</span>
          <span className="admin-search-trigger__label" style={{ color: '#4D4635', fontWeight: '600' }}>البحث الشامل والتوجيه السريع...</span>
          <span className="admin-search-trigger__label-short" style={{ color: '#4D4635', fontWeight: '600' }}>البحث</span>
          <kbd
            className="admin-search-trigger__kbd"
            style={{
              backgroundColor: '#735C00',
              color: '#FFFFFF',
              padding: '3px 8px',
              borderRadius: '6px',
              fontSize: '11px',
              fontWeight: '700',
              letterSpacing: '0.5px',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.25)'
            }}
          >
            Ctrl+K
          </kbd>
        </button>

        <AdminNotificationBell onNotificationClick={onNotificationClick} />
      </div>
    </header>
  )
}

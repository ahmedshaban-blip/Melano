import { AdminNotificationBell } from '../../../../features/admin/notifications/index.js'

export function AdminContentHeader({ resolvedTitle, onOpenCommandPalette, onNotificationClick }) {
  return (
    <header className="admin-content-header">
      {resolvedTitle ? (
        <h2 className="admin-content-header__title">{resolvedTitle}</h2>
      ) : (
        <span aria-hidden="true" />
      )}

      <div className="admin-content-header__actions">
        <button
          type="button"
          className="admin-search-trigger"
          onClick={onOpenCommandPalette}
          aria-label="البحث الشامل والتوجيه السريع"
        >
          <span className="material-symbols-outlined admin-search-trigger__icon">search</span>
          <span className="admin-search-trigger__label">البحث الشامل والتوجيه السريع...</span>
          <span className="admin-search-trigger__label-short">البحث</span>
          <kbd className="admin-search-trigger__kbd">Ctrl+K</kbd>
        </button>

        <AdminNotificationBell onNotificationClick={onNotificationClick} />
      </div>
    </header>
  )
}

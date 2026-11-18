export function AdminSidebarUserMenu({
  isMenuOpen,
  displayName,
  displayEmail,
  avatarLetter,
  onToggleMenu,
  onCloseMenu,
  onSignOut,
}) {
  return (
    <div className="sidebar-footer">
      <button
        type="button"
        className={`user-profile ${isMenuOpen ? 'is-open' : ''}`}
        onClick={onToggleMenu}
        title={`${displayName} — ${displayEmail}`}
        aria-haspopup="menu"
        aria-expanded={isMenuOpen}
        aria-label={`حساب ${displayName}`}
      >
        <div className="profile-avatar" aria-hidden="true">
          {avatarLetter}
        </div>
        <div className="profile-details">
          <p className="profile-name" title={displayName}>
            {displayName}
          </p>
          <p className="profile-email" title={displayEmail}>
            {displayEmail}
          </p>
        </div>
        <span className="material-symbols-outlined user-profile__chevron" aria-hidden="true">
          unfold_more
        </span>
      </button>

      {isMenuOpen && (
        <>
          {/* Click outside to close */}
          <button
            type="button"
            className="user-profile-scrim"
            onClick={onCloseMenu}
            aria-label="إغلاق قائمة الحساب"
            tabIndex={-1}
          />

          {/* Dropdown Menu Card */}
          <div className="user-menu" role="menu" aria-label="خيارات الحساب">
            <div className="user-menu__header">
              <p className="user-menu__role">دخول بصفتك</p>
              <p className="user-menu__name">{displayName}</p>
            </div>
            <button
              type="button"
              role="menuitem"
              className="user-menu__action"
              onClick={onSignOut}
            >
              <span className="material-symbols-outlined" aria-hidden="true">logout</span>
              تسجيل الخروج
            </button>
          </div>
        </>
      )}
    </div>
  )
}

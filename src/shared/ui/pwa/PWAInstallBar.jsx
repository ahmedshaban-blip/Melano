import { getBannerMessage } from './messages.js'

export function PWAInstallBar({ isVisible, showInstallSuccess, showManualInstallHint, onInstall, onDismiss }) {
  const stateClass = showInstallSuccess
    ? ' pwa-install-banner--success'
    : showManualInstallHint
      ? ' pwa-install-banner--hint'
      : ''

  return (
    <div
      className={`pwa-install-banner${stateClass} ${isVisible ? 'pwa-visible' : ''}`}
      role="dialog"
      aria-label="تثبيت تطبيق متجر ميلانو"
    >
      <div className="pwa-container">
        <button className="pwa-btn-close" type="button" onClick={onDismiss} aria-label="إغلاق">
          <span className="material-symbols-outlined" aria-hidden="true">close</span>
        </button>

        <div className="pwa-info">
          <div className="pwa-logo-container">
            <img
              src="/favicon.png"
              alt="شعار ميلانو"
              className="pwa-logo"
            />
          </div>
          <div className="pwa-copy">
            <h3>تطبيق متجر ميلانو</h3>
            <p>
              {getBannerMessage({ showInstallSuccess, showManualInstallHint })}
            </p>
          </div>
        </div>

        <div className="pwa-actions">
          {showInstallSuccess ? (
            <div className="pwa-success-badge" aria-hidden="true">
              <span className="material-symbols-outlined">check_circle</span>
              <span>التطبيق جاهز على جهازك</span>
            </div>
          ) : (
            <button className="pwa-btn-install" type="button" onClick={onInstall}>
              <span className="material-symbols-outlined" aria-hidden="true">download</span>
              <span>تثبيت</span>
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

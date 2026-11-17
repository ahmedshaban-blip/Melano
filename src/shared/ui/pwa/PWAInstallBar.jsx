import { getBannerMessage } from './messages.js'

export function PWAInstallBar({ isVisible, showInstallSuccess, showManualInstallHint, onInstall, onDismiss }) {
  return (
    // Main Bottom Floating Banner
    <div className={`pwa-install-banner ${isVisible ? 'pwa-visible' : ''}`}>
      <div className="pwa-container">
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
          <button className="pwa-btn-install" onClick={onInstall}>
            تثبيت
          </button>
          <button className="pwa-btn-close" onClick={onDismiss} aria-label="إغلاق">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>
      </div>
    </div>
  )
}
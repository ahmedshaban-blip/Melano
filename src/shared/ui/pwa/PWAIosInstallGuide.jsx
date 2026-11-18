import { IosShareStep, OpenInSafariSteps } from './IosInstallGuideSteps.jsx'

export const GUIDE_MODE_IOS_SAFARI = 'ios-safari'
export const GUIDE_MODE_IOS_NON_SAFARI = 'ios-non-safari'

export function PWAIosInstallGuide({ guideMode, onClose }) {
  const showIosGuide = guideMode !== null

  return (
    // iOS Step-by-Step Instruction Guide
    <div className={`pwa-ios-overlay ${showIosGuide ? 'ios-visible' : ''}`} onClick={onClose}>
      <div className="pwa-ios-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="pwa-ios-header">
          <h3>{guideMode === GUIDE_MODE_IOS_NON_SAFARI ? 'افتحي الموقع في سفاري أولاً' : 'تثبيت التطبيق على آيفون'}</h3>
          <button className="pwa-ios-close" onClick={onClose} aria-label="إغلاق">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <div className="pwa-ios-appinfo">
          <div className="pwa-logo-container">
            <img src="/favicon.png" alt="شعار ميلانو" className="pwa-logo" />
          </div>
          <h4>متجر ميلانو</h4>
          <p>ميلانو لمستحضرات التجميل الفاخرة</p>
        </div>

        {guideMode === GUIDE_MODE_IOS_NON_SAFARI ? <OpenInSafariSteps /> : <IosShareStep />}
      </div>
    </div>
  )
}

export const GUIDE_MODE_IOS_SAFARI = 'ios-safari'
export const GUIDE_MODE_IOS_NON_SAFARI = 'ios-non-safari'

function IosShareStep() {
  return (
    <div className="pwa-ios-steps">
      <div className="pwa-ios-step">
        <div className="step-number">١</div>
        <div className="step-text">
          اضغطي على زر <strong>المشاركة</strong>
          <span className="ios-icon-inline">
            <span className="material-symbols-outlined" style={{ fontSize: '1.2rem' }}>ios_share</span>
          </span>
          في شريط الأدوات السفلي لمتصفح سفاري.
        </div>
      </div>
      <div className="pwa-ios-step">
        <div className="step-number">٢</div>
        <div className="step-text">
          مرري القائمة لأسفل ثم اضغطي على خيار <strong>إضافة إلى الصفحة الرئيسية</strong>
          <span className="ios-icon-inline">
            <span className="material-symbols-outlined" style={{ fontSize: '1.2rem' }}>add_box</span>
          </span>
          .
        </div>
      </div>
      <div className="pwa-ios-step">
        <div className="step-number">٣</div>
        <div className="step-text">
          اضغطي على <strong>إضافة (Add)</strong> في الزاوية العلوية اليمنى لتأكيد التثبيت.
        </div>
      </div>
    </div>
  )
}

function OpenInSafariSteps() {
  return (
    <div className="pwa-ios-steps">
      <div className="pwa-ios-step">
        <div className="step-number">١</div>
        <div className="step-text">
          افتحي هذا الموقع في <strong>Safari</strong> لأن آيفون يسمح بإضافة التطبيق إلى الشاشة الرئيسية من سفاري فقط.
        </div>
      </div>
      <div className="pwa-ios-step">
        <div className="step-number">٢</div>
        <div className="step-text">
          بعد فتح الموقع في سفاري، اضغطي مرة أخرى على زر <strong>تثبيت</strong> ليظهر لك دليل التثبيت.
        </div>
      </div>
    </div>
  )
}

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

        <div className="pwa-ios-arrow">
          <span className="material-symbols-outlined">keyboard_double_arrow_down</span>
        </div>
      </div>
    </div>
  )
}
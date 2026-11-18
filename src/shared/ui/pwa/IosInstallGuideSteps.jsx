export function IosShareStep() {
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

export function OpenInSafariSteps() {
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

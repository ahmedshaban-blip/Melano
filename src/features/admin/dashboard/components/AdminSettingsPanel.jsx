const CURRENCY = 'ج.م.'

function SettingsRow({ title, hint, children }) {
  return (
    <div className="admin-setting-row">
      <div className="admin-setting-row__copy">
        <h4>{title}</h4>
        {hint ? <p>{hint}</p> : null}
      </div>
      <div className="admin-setting-row__control">{children}</div>
    </div>
  )
}

function SaveButton({ onClick, disabled, children }) {
  return (
    <button type="button" className="admin-setting-save" onClick={onClick} disabled={disabled}>
      {children}
    </button>
  )
}

export function AdminSettingsPanel({
  shippingFeeInput,
  setShippingFeeInput,
  isSavingFee,
  onSaveShippingFee,
  codFeeInput,
  setCodFeeInput,
  isSavingCodFee,
  onSaveCodFee,
  phoneInput,
  setPhoneInput,
  isSavingPhone,
  onSavePhone,
  freeShippingThresholdInput,
  setFreeShippingThresholdInput,
  freeShippingActiveInput,
  setFreeShippingActiveInput,
  isSavingThreshold,
  onSaveFreeShippingSettings,
  walletNumberInput,
  setWalletNumberInput,
  isSavingWallet,
  onSaveWalletNumber,
  instapayAddressInput,
  setInstapayAddressInput,
  instapayPhoneInput,
  setInstapayPhoneInput,
  isSavingInstapay,
  onSaveInstapay,
}) {
  return (
    <details className="admin-settings-panel">
      <summary className="admin-settings-panel__summary">
        <span className="material-symbols-outlined">tune</span>
        <span className="admin-settings-panel__summary-copy">
          <strong>إعدادات المتجر</strong>
          <small>الشحن، رسوم الدفع عند الاستلام، خدمة العملاء، وبيانات الدفع</small>
        </span>
        <span className="material-symbols-outlined admin-settings-panel__chevron">expand_more</span>
      </summary>

      <div className="admin-settings-panel__body">
        <SettingsRow
          title="مصاريف الشحن الافتراضية"
          hint="تكلفة شحن الطلبات المطبقة في صفحة الدفع."
        >
          <input
            type="number"
            className="admin-setting-input admin-setting-input--short"
            value={shippingFeeInput}
            onChange={(e) => setShippingFeeInput(e.target.value)}
            aria-label="مصاريف الشحن الافتراضية"
          />
          <span className="admin-setting-unit">{CURRENCY}</span>
          <SaveButton onClick={onSaveShippingFee} disabled={isSavingFee}>
            {isSavingFee ? 'جاري الحفظ...' : 'حفظ'}
          </SaveButton>
        </SettingsRow>

        <SettingsRow
          title="رسوم الدفع عند الاستلام (COD)"
          hint="رسوم إضافية تُطبَّق عند اختيار الدفع عند الاستلام."
        >
          <input
            type="number"
            className="admin-setting-input admin-setting-input--short"
            value={codFeeInput}
            onChange={(e) => setCodFeeInput(e.target.value)}
            aria-label="رسوم الدفع عند الاستلام"
          />
          <span className="admin-setting-unit">{CURRENCY}</span>
          <SaveButton onClick={onSaveCodFee} disabled={isSavingCodFee}>
            {isSavingCodFee ? 'جاري الحفظ...' : 'حفظ'}
          </SaveButton>
        </SettingsRow>

        <SettingsRow
          title="رقم خدمة العملاء (واتساب)"
          hint="رقم واتساب المستخدم لتأكيد الطلبات والدفع."
        >
          <input
            type="text"
            className="admin-setting-input admin-setting-input--phone"
            value={phoneInput}
            onChange={(e) => setPhoneInput(e.target.value)}
            aria-label="رقم خدمة العملاء"
          />
          <SaveButton onClick={onSavePhone} disabled={isSavingPhone}>
            {isSavingPhone ? 'جاري الحفظ...' : 'حفظ'}
          </SaveButton>
        </SettingsRow>

        <SettingsRow
          title="الشحن المجاني"
          hint="تفعيل الشحن المجاني وتحديد الحد الأدنى المطلوب."
        >
          <select
            className="admin-setting-input"
            value={freeShippingActiveInput}
            onChange={(e) => setFreeShippingActiveInput(e.target.value)}
            aria-label="حالة الشحن المجاني"
          >
            <option value="true">مفعّل</option>
            <option value="false">معطّل</option>
          </select>
          {freeShippingActiveInput === 'true' && (
            <>
              <input
                type="number"
                className="admin-setting-input admin-setting-input--short"
                value={freeShippingThresholdInput}
                onChange={(e) => setFreeShippingThresholdInput(e.target.value)}
                aria-label="الحد الأدنى للشحن المجاني"
              />
              <span className="admin-setting-unit">{CURRENCY}</span>
            </>
          )}
          <SaveButton onClick={onSaveFreeShippingSettings} disabled={isSavingThreshold}>
            {isSavingThreshold ? 'جاري الحفظ...' : 'حفظ'}
          </SaveButton>
        </SettingsRow>

        <SettingsRow
          title="أرقام المحافظ الإلكترونية"
          hint="رقم محفظة واحد أو أكثر مفصولة بفاصلة."
        >
          <input
            type="text"
            className="admin-setting-input admin-setting-input--wide"
            value={walletNumberInput}
            onChange={(e) => setWalletNumberInput(e.target.value)}
            placeholder="01013857887, 01222222222"
            aria-label="أرقام المحافظ الإلكترونية"
          />
          <SaveButton onClick={onSaveWalletNumber} disabled={isSavingWallet}>
            {isSavingWallet ? 'جاري الحفظ...' : 'حفظ'}
          </SaveButton>
        </SettingsRow>

        <SettingsRow
          title="بيانات إنستا باي (InstaPay)"
          hint="عنوان إنستا باي (IPA) أو رقم الهاتف المرتبط أو كليهما."
        >
          <input
            type="text"
            className="admin-setting-input admin-setting-input--wide"
            value={instapayAddressInput}
            onChange={(e) => setInstapayAddressInput(e.target.value)}
            placeholder="name@instapay"
            aria-label="عنوان إنستا باي"
          />
          <input
            type="text"
            className="admin-setting-input admin-setting-input--phone"
            value={instapayPhoneInput}
            onChange={(e) => setInstapayPhoneInput(e.target.value)}
            placeholder="01013857887"
            aria-label="رقم هاتف إنستا باي"
          />
          <SaveButton onClick={onSaveInstapay} disabled={isSavingInstapay}>
            {isSavingInstapay ? 'جاري الحفظ...' : 'حفظ'}
          </SaveButton>
        </SettingsRow>
      </div>
    </details>
  )
}

import { CURRENCY } from './settingsConstants.js'
import { SaveButton, SettingsRow } from './SettingsRow.jsx'

export function FreeShippingRow({
  freeShippingThresholdInput,
  setFreeShippingThresholdInput,
  freeShippingActiveInput,
  setFreeShippingActiveInput,
  isSavingThreshold,
  onSaveFreeShippingSettings,
}) {
  return (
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
  )
}

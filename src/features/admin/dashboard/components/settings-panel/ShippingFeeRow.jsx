import { CURRENCY } from './settingsConstants.js'
import { SaveButton, SettingsRow } from './SettingsRow.jsx'

export function ShippingFeeRow({ shippingFeeInput, setShippingFeeInput, isSavingFee, onSaveShippingFee }) {
  return (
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
  )
}

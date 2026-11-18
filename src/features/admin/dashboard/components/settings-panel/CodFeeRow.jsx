import { CURRENCY } from './settingsConstants.js'
import { SaveButton, SettingsRow } from './SettingsRow.jsx'

export function CodFeeRow({ codFeeInput, setCodFeeInput, isSavingCodFee, onSaveCodFee }) {
  return (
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
  )
}

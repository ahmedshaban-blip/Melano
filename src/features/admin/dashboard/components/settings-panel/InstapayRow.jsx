import { SaveButton, SettingsRow } from './SettingsRow.jsx'

export function InstapayRow({
  instapayAddressInput,
  setInstapayAddressInput,
  instapayPhoneInput,
  setInstapayPhoneInput,
  isSavingInstapay,
  onSaveInstapay,
}) {
  return (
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
  )
}

import { SaveButton, SettingsRow } from './SettingsRow.jsx'

export function CustomerServicePhoneRow({ phoneInput, setPhoneInput, isSavingPhone, onSavePhone }) {
  return (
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
  )
}

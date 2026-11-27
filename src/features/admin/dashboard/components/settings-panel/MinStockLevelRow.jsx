import { SaveButton, SettingsRow } from './SettingsRow.jsx'

export function MinStockLevelRow({ minStockLevelInput, setMinStockLevelInput, isSavingMinStock, onSaveMinStockLevel }) {
  return (
    <SettingsRow title="الحد الأدنى للمخزون" hint="الحد الأدنى الذي يظهر عنده تنبيه انخفاض المخزون للمنتجات.">
      <input
        type="number"
        min="1"
        step="1"
        className="admin-setting-input admin-setting-input--short"
        value={minStockLevelInput}
        onChange={(e) => setMinStockLevelInput(e.target.value)}
        aria-label="الحد الأدنى للمخزون"
      />
      <span className="admin-setting-unit">قطعة</span>
      <SaveButton onClick={onSaveMinStockLevel} disabled={isSavingMinStock}>
        {isSavingMinStock ? 'جاري الحفظ...' : 'حفظ'}
      </SaveButton>
    </SettingsRow>
  )
}

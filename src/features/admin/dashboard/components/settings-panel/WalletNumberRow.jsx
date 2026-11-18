import { SaveButton, SettingsRow } from './SettingsRow.jsx'

export function WalletNumberRow({ walletNumberInput, setWalletNumberInput, isSavingWallet, onSaveWalletNumber }) {
  return (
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
  )
}

import { SettingsPanelSummary } from './settings-panel/SettingsPanelSummary.jsx'
import { SettingsPanelBody } from './settings-panel/SettingsPanelBody.jsx'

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
  minStockLevelInput,
  setMinStockLevelInput,
  isSavingMinStock,
  onSaveMinStockLevel,
  handleSaveMinStockLevel,
}) {
  return (
    <details className="admin-settings-panel">
      <SettingsPanelSummary />
      <SettingsPanelBody
        shippingFeeInput={shippingFeeInput}
        setShippingFeeInput={setShippingFeeInput}
        isSavingFee={isSavingFee}
        onSaveShippingFee={onSaveShippingFee}
        codFeeInput={codFeeInput}
        setCodFeeInput={setCodFeeInput}
        isSavingCodFee={isSavingCodFee}
        onSaveCodFee={onSaveCodFee}
        phoneInput={phoneInput}
        setPhoneInput={setPhoneInput}
        isSavingPhone={isSavingPhone}
        onSavePhone={onSavePhone}
        freeShippingThresholdInput={freeShippingThresholdInput}
        setFreeShippingThresholdInput={setFreeShippingThresholdInput}
        freeShippingActiveInput={freeShippingActiveInput}
        setFreeShippingActiveInput={setFreeShippingActiveInput}
        isSavingThreshold={isSavingThreshold}
        onSaveFreeShippingSettings={onSaveFreeShippingSettings}
        walletNumberInput={walletNumberInput}
        setWalletNumberInput={setWalletNumberInput}
        isSavingWallet={isSavingWallet}
        onSaveWalletNumber={onSaveWalletNumber}
        instapayAddressInput={instapayAddressInput}
        setInstapayAddressInput={setInstapayAddressInput}
        instapayPhoneInput={instapayPhoneInput}
        setInstapayPhoneInput={setInstapayPhoneInput}
        isSavingInstapay={isSavingInstapay}
        onSaveInstapay={onSaveInstapay}
        minStockLevelInput={minStockLevelInput}
        setMinStockLevelInput={setMinStockLevelInput}
        isSavingMinStock={isSavingMinStock}
        onSaveMinStockLevel={onSaveMinStockLevel ?? handleSaveMinStockLevel}
      />
    </details>
  )
}

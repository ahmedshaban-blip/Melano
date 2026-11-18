import { ShippingFeeRow } from './ShippingFeeRow.jsx'
import { CodFeeRow } from './CodFeeRow.jsx'
import { CustomerServicePhoneRow } from './CustomerServicePhoneRow.jsx'
import { FreeShippingRow } from './FreeShippingRow.jsx'
import { WalletNumberRow } from './WalletNumberRow.jsx'
import { InstapayRow } from './InstapayRow.jsx'

export function SettingsPanelBody({
  shippingFeeInput, setShippingFeeInput, isSavingFee, onSaveShippingFee,
  codFeeInput, setCodFeeInput, isSavingCodFee, onSaveCodFee,
  phoneInput, setPhoneInput, isSavingPhone, onSavePhone,
  freeShippingThresholdInput, setFreeShippingThresholdInput,
  freeShippingActiveInput, setFreeShippingActiveInput, isSavingThreshold, onSaveFreeShippingSettings,
  walletNumberInput, setWalletNumberInput, isSavingWallet, onSaveWalletNumber,
  instapayAddressInput, setInstapayAddressInput, instapayPhoneInput, setInstapayPhoneInput,
  isSavingInstapay, onSaveInstapay,
}) {
  return (
    <div className="admin-settings-panel__body">
      <ShippingFeeRow
        shippingFeeInput={shippingFeeInput}
        setShippingFeeInput={setShippingFeeInput}
        isSavingFee={isSavingFee}
        onSaveShippingFee={onSaveShippingFee}
      />
      <CodFeeRow
        codFeeInput={codFeeInput}
        setCodFeeInput={setCodFeeInput}
        isSavingCodFee={isSavingCodFee}
        onSaveCodFee={onSaveCodFee}
      />
      <CustomerServicePhoneRow
        phoneInput={phoneInput}
        setPhoneInput={setPhoneInput}
        isSavingPhone={isSavingPhone}
        onSavePhone={onSavePhone}
      />
      <FreeShippingRow
        freeShippingThresholdInput={freeShippingThresholdInput}
        setFreeShippingThresholdInput={setFreeShippingThresholdInput}
        freeShippingActiveInput={freeShippingActiveInput}
        setFreeShippingActiveInput={setFreeShippingActiveInput}
        isSavingThreshold={isSavingThreshold}
        onSaveFreeShippingSettings={onSaveFreeShippingSettings}
      />
      <WalletNumberRow
        walletNumberInput={walletNumberInput}
        setWalletNumberInput={setWalletNumberInput}
        isSavingWallet={isSavingWallet}
        onSaveWalletNumber={onSaveWalletNumber}
      />
      <InstapayRow
        instapayAddressInput={instapayAddressInput}
        setInstapayAddressInput={setInstapayAddressInput}
        instapayPhoneInput={instapayPhoneInput}
        setInstapayPhoneInput={setInstapayPhoneInput}
        isSavingInstapay={isSavingInstapay}
        onSaveInstapay={onSaveInstapay}
      />
    </div>
  )
}

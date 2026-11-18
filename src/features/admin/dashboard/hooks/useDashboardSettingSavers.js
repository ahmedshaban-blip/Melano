import { useState } from 'react'
import { buildSettingSavers } from './settingSaverConfigs.js'

export function useDashboardSettingSavers({
  shippingFeeInput, codFeeInput, phoneInput, freeShippingThresholdInput,
  freeShippingActiveInput, walletNumberInput, instapayAddressInput, instapayPhoneInput,
  setDashboardError,
}) {
  const [isSavingFee, setIsSavingFee] = useState(false)
  const [isSavingCodFee, setIsSavingCodFee] = useState(false)
  const [isSavingPhone, setIsSavingPhone] = useState(false)
  const [isSavingThreshold, setIsSavingThreshold] = useState(false)
  const [isSavingWallet, setIsSavingWallet] = useState(false)
  const [isSavingInstapay, setIsSavingInstapay] = useState(false)

  const savers = buildSettingSavers({
    shippingFeeInput, codFeeInput, phoneInput, freeShippingThresholdInput,
    freeShippingActiveInput, walletNumberInput, instapayAddressInput, instapayPhoneInput,
  }, {
    setIsSavingFee, setIsSavingCodFee, setIsSavingPhone,
    setIsSavingThreshold, setIsSavingWallet, setIsSavingInstapay,
  }, setDashboardError)

  return {
    shippingFeeInput, codFeeInput, phoneInput, freeShippingThresholdInput,
    freeShippingActiveInput, walletNumberInput, instapayAddressInput, instapayPhoneInput,
    isSavingFee, isSavingCodFee, isSavingPhone, isSavingThreshold, isSavingWallet, isSavingInstapay,
    ...savers,
  }
}

import { useState } from 'react'
import { buildSettingSavers } from './settingSaverConfigs.js'
import { buildMinStockSettingSaver } from './minStockSettingSaver.js'

export function useDashboardSettingSavers({
  shippingFeeInput,
  codFeeInput,
  phoneInput,
  freeShippingThresholdInput,
  freeShippingActiveInput,
  walletNumberInput,
  instapayAddressInput,
  instapayPhoneInput,
  minStockLevelInput,
  setDashboardError,
  onSettingsRefresh,
}) {
  const [isSavingFee, setIsSavingFee] = useState(false)
  const [isSavingCodFee, setIsSavingCodFee] = useState(false)
  const [isSavingPhone, setIsSavingPhone] = useState(false)
  const [isSavingThreshold, setIsSavingThreshold] = useState(false)
  const [isSavingWallet, setIsSavingWallet] = useState(false)
  const [isSavingInstapay, setIsSavingInstapay] = useState(false)
  const [isSavingMinStock, setIsSavingMinStock] = useState(false)

  const savers = buildSettingSavers(
    {
      shippingFeeInput,
      codFeeInput,
      phoneInput,
      freeShippingThresholdInput,
      freeShippingActiveInput,
      walletNumberInput,
      instapayAddressInput,
      instapayPhoneInput,
    },
    {
      setIsSavingFee,
      setIsSavingCodFee,
      setIsSavingPhone,
      setIsSavingThreshold,
      setIsSavingWallet,
      setIsSavingInstapay,
    },
    setDashboardError
  )

  const minStockSaver = buildMinStockSettingSaver({
    minStockLevelInput,
    setIsSavingMinStock,
    setDashboardError,
    onRefresh: onSettingsRefresh,
  })

  return {
    shippingFeeInput,
    codFeeInput,
    phoneInput,
    freeShippingThresholdInput,
    freeShippingActiveInput,
    walletNumberInput,
    instapayAddressInput,
    instapayPhoneInput,
    minStockLevelInput,
    isSavingFee,
    isSavingCodFee,
    isSavingPhone,
    isSavingThreshold,
    isSavingWallet,
    isSavingInstapay,
    isSavingMinStock,
    ...savers,
    ...minStockSaver,
  }
}

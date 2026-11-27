import { useMemo, useState } from 'react'

export function useDashboardSettingsState() {
  const [shippingFeeInput, setShippingFeeInput] = useState('50')
  const [codFeeInput, setCodFeeInput] = useState('15')
  const [phoneInput, setPhoneInput] = useState('01013857887')
  const [freeShippingThresholdInput, setFreeShippingThresholdInput] = useState('250')
  const [freeShippingActiveInput, setFreeShippingActiveInput] = useState('true')
  const [walletNumberInput, setWalletNumberInput] = useState('01013857887')
  const [instapayAddressInput, setInstapayAddressInput] = useState('')
  const [instapayPhoneInput, setInstapayPhoneInput] = useState('')
  const [minStockLevelInput, setMinStockLevelInput] = useState('5')

  const settingsSetters = useMemo(
    () => ({
      setShippingFeeInput,
      setCodFeeInput,
      setPhoneInput,
      setFreeShippingThresholdInput,
      setFreeShippingActiveInput,
      setWalletNumberInput,
      setInstapayAddressInput,
      setInstapayPhoneInput,
      setMinStockLevelInput,
    }),
    []
  )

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
    ...settingsSetters,
    settingsSetters,
  }
}

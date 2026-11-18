import { useEffect, useState } from 'react'
import { fetchPaymentSettings } from '../../cart/index.js'

export function usePaymentSettings() {
  const [codFee, setCodFee] = useState(0)
  const [customerPhone, setCustomerPhone] = useState('01013857887')
  const [walletNumber, setWalletNumber] = useState('01013857887')
  const [instapayAddress, setInstapayAddress] = useState('')
  const [instapayPhone, setInstapayPhone] = useState('')

  useEffect(() => {
    fetchPaymentSettings()
      .then(({ codFee, customerPhone: phone, walletNumber: num, instapayAddress: address, instapayPhone: instaPhone }) => {
        setCodFee(codFee)
        setCustomerPhone(phone)
        setWalletNumber(num)
        setInstapayAddress(address)
        setInstapayPhone(instaPhone)
      })
      .catch((err) => console.error('Failed to load payment settings:', err))
  }, [])

  return { codFee, customerPhone, walletNumber, instapayAddress, instapayPhone }
}

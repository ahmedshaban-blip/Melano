import { useEffect, useState } from 'react'
import { fetchCustomerAddressRow } from '../services/shippingAddressService.js'
import { emptyAddressForm, parseStoredAddresses } from '../shippingAddressUtils.js'

export function useShippingAddressesState({ user, isLoadingSession }) {
  const [addresses, setAddresses] = useState([])
  const [selectedAddressId, setSelectedAddressId] = useState(null)
  const [addressForm, setAddressForm] = useState(emptyAddressForm)
  const [isEditingAddress, setIsEditingAddress] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    if (isLoadingSession) return

    if (user) {
      fetchCustomerAddressRow(user.id).then(({ data, error }) => {
        if (!error && data) {
          const parsedAddresses = parseStoredAddresses(data.address || '', data)

          setAddresses(parsedAddresses)

          const defaultAddress = parsedAddresses.find((a) => a.isDefault) || parsedAddresses[0]
          if (defaultAddress) {
            setSelectedAddressId(defaultAddress.id)
            setAddressForm({
              name: defaultAddress.recipient,
              phone: defaultAddress.phone,
              address: `${defaultAddress.street}, ${defaultAddress.city}`,
            })
            setIsEditingAddress(false)
          } else {
            setAddressForm({
              name: data.full_name || '',
              phone: data.phone || '',
              address: '',
            })
            setIsEditingAddress(true)
          }
        }
      })
    }
  }, [isLoadingSession, user])

  const handleSelectAddress = (address) => {
    setSelectedAddressId(address.id)
    setAddressForm({
      name: address.recipient,
      phone: address.phone,
      address: `${address.street}, ${address.city}`,
    })
    setIsEditingAddress(false)
  }

  const clearSelectedAddress = () => {
    setSelectedAddressId(null)
    setAddressForm({ name: '', phone: '', address: '' })
    setIsEditingAddress(true)
  }

  return {
    addresses,
    setAddresses,
    selectedAddressId,
    addressForm,
    setAddressForm,
    isEditingAddress,
    setIsEditingAddress,
    errorMessage,
    setErrorMessage,
    handleSelectAddress,
    clearSelectedAddress,
  }
}

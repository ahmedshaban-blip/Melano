import { generateAddressId } from './shippingAddressUtils.js'

export function buildUpdatedAddresses({ addresses, editingAddress, addressModalForm }) {
  let updatedAddresses = [...addresses]
  let savedAddressId

  if (editingAddress) {
    savedAddressId = editingAddress.id
    updatedAddresses = updatedAddresses.map((addr) => {
      if (addr.id === editingAddress.id) {
        return {
          ...addr,
          title: addressModalForm.title.trim() || 'عنوان شحن',
          recipient: addressModalForm.recipient.trim(),
          street: addressModalForm.street.trim(),
          city: addressModalForm.city.trim(),
          phone: addressModalForm.phone.trim(),
          isDefault: addressModalForm.isDefault,
        }
      }
      return addressModalForm.isDefault ? { ...addr, isDefault: false } : addr
    })
  } else {
    savedAddressId = generateAddressId()
    const newAddress = {
      id: savedAddressId,
      title: addressModalForm.title.trim() || 'عنوان شحن',
      recipient: addressModalForm.recipient.trim(),
      street: addressModalForm.street.trim(),
      city: addressModalForm.city.trim(),
      phone: addressModalForm.phone.trim(),
      isDefault: addressModalForm.isDefault,
    }

    if (newAddress.isDefault) {
      updatedAddresses = updatedAddresses.map((addr) => ({ ...addr, isDefault: false }))
    }
    updatedAddresses.push(newAddress)
  }

  if (updatedAddresses.length === 1) {
    updatedAddresses[0].isDefault = true
  }

  return { updatedAddresses, savedAddressId }
}

export function addressesAfterRemoval(addresses, addressToDeleteId) {
  const updatedAddresses = addresses.filter((addr) => addr.id !== addressToDeleteId)

  if (updatedAddresses.length > 0 && !updatedAddresses.some((addr) => addr.isDefault)) {
    updatedAddresses[0].isDefault = true
  }

  return updatedAddresses
}

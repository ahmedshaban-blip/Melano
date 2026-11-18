import { generateAddressId } from './shippingAddressUtils.js'

/**
 * After a storefront order is placed, persist the order's shipping address on
 * the customer only when it does not already match a saved one.
 */
export function addressesWithOrderAddress(addresses, addressForm) {
  const updatedAddresses = [...addresses]
  const formAddressClean = addressForm.address.trim()
  const matchedIndex = updatedAddresses.findIndex(addr =>
    addr.recipient === addressForm.name.trim() &&
    addr.phone === addressForm.phone.trim() &&
    (`${addr.street}, ${addr.city}` === formAddressClean || addr.street === formAddressClean)
  )

  if (matchedIndex === -1) {
    updatedAddresses.push({
      id: generateAddressId(),
      title: `عنوان شحن - ${new Date().toLocaleDateString('ar-EG')}`,
      recipient: addressForm.name.trim(),
      street: addressForm.address.trim(),
      city: '',
      phone: addressForm.phone.trim(),
      isDefault: updatedAddresses.length === 0
    })
  }

  return updatedAddresses
}

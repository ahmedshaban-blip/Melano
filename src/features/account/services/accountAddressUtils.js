const DEFAULT_CITY = 'القاهرة'
const DEFAULT_ADDRESS_TITLE = 'عنوان شحن'
const NO_ADDRESS_VALUE = '-'

/**
 * @returns {string} A fresh id for a client-side (not yet persisted) address.
 */
export function generateAddressId() {
  return `address-${Date.now()}`
}

export function createEmptyAddressForm() {
  return {
    title: '',
    recipient: '',
    street: '',
    city: DEFAULT_CITY,
    phone: '',
    isDefault: false,
  }
}

/**
 * The profile stores addresses as a JSON string, but legacy rows hold a single
 * plain-text address. Unparseable JSON degrades to "no addresses" rather than
 * throwing, so a bad row never blocks the whole account page.
 *
 * @param {{ name?: string, phone?: string, address?: string } | null} profile
 * @returns {Array<object>}
 */
export function parseUserAddresses(profile) {
  if (!profile || !profile.address || profile.address === NO_ADDRESS_VALUE) {
    return []
  }

  const rawAddress = profile.address.trim()

  if (rawAddress.startsWith('[')) {
    try {
      return JSON.parse(rawAddress)
    } catch (err) {
      console.error('Failed to parse addresses JSON:', err)
      return []
    }
  }

  return [
    {
      id: 'default',
      title: 'عنوان الشحن الافتراضي',
      recipient: profile.name || '',
      street: profile.address,
      city: 'مصر',
      phone: profile.phone || '',
      isDefault: true,
    },
  ]
}

export function isAddressFormValid(addressForm) {
  return Boolean(addressForm.recipient.trim() && addressForm.street.trim() && addressForm.phone.trim())
}

function normalizedAddress(addressForm) {
  return {
    title: addressForm.title.trim() || DEFAULT_ADDRESS_TITLE,
    recipient: addressForm.recipient.trim(),
    street: addressForm.street.trim(),
    city: addressForm.city.trim(),
    phone: addressForm.phone.trim(),
    isDefault: addressForm.isDefault,
  }
}

/**
 * @returns {Array<object>} The address list with the form applied: either the
 * edited entry replaced in place, or a new entry appended. Setting one entry
 * as default clears the flag on the others, and a list that ends up with a
 * single entry always keeps that entry as the default.
 */
export function applyAddressForm(addresses, addressForm, editingAddress) {
  let updatedAddresses = [...addresses]

  if (editingAddress) {
    updatedAddresses = updatedAddresses.map((addr) => {
      if (addr.id === editingAddress.id) {
        return { ...addr, ...normalizedAddress(addressForm) }
      }
      return addressForm.isDefault ? { ...addr, isDefault: false } : addr
    })
  } else {
    const newAddress = { id: generateAddressId(), ...normalizedAddress(addressForm) }

    if (newAddress.isDefault) {
      updatedAddresses = updatedAddresses.map((addr) => ({ ...addr, isDefault: false }))
    }
    updatedAddresses.push(newAddress)
  }

  if (updatedAddresses.length === 1) {
    updatedAddresses[0].isDefault = true
  }

  return updatedAddresses
}

/**
 * @returns {Array<object>} The list without `addressId`, promoting a new
 * default when the removal would otherwise leave the customer with none.
 */
export function removeAddress(addresses, addressId) {
  const updatedAddresses = addresses.filter((addr) => addr.id !== addressId)

  if (updatedAddresses.length > 0 && !updatedAddresses.some((addr) => addr.isDefault)) {
    updatedAddresses[0].isDefault = true
  }

  return updatedAddresses
}
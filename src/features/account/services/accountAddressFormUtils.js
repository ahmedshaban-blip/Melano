/**
 * Form-side helpers for the shipping-address book: id generation, the empty
 * form shape, validation, and applying a form onto the address list.
 *
 * @module services/account/accountAddressFormUtils
 */
const DEFAULT_CITY = 'القاهرة'
const DEFAULT_ADDRESS_TITLE = 'عنوان شحن'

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

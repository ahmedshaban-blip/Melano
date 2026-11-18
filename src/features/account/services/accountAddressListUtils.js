/**
 * List-side helpers for the shipping-address book: parsing the stored profile
 * `address` column and removing an entry.
 *
 * @module services/account/accountAddressListUtils
 */
const NO_ADDRESS_VALUE = '-'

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

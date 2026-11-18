/**
 * Shipping-address book helpers for the account page.
 *
 * Split into the form-side and list-side modules while this file stays the
 * stable entry point importers already resolve as `../services/accountAddressUtils.js`.
 *
 * @module services/accountAddressUtils
 */
export {
    generateAddressId,
    createEmptyAddressForm,
    isAddressFormValid,
    applyAddressForm,
} from './accountAddressFormUtils.js'
export { parseUserAddresses, removeAddress } from './accountAddressListUtils.js'

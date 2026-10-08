/**
 * Payment-display settings (COD fee, service phone, wallet/InstaPay targets).
 *
 * `fetchPaymentSettings` reads the whole set through `settingsService`
 * (cached 5 minutes); the single-key accessors read the row directly via
 * `readSettingValue`, except the customer-service phone which reuses the
 * shared cached lookup so the floating WhatsApp button and the home page
 * share one request per page load.
 *
 * @module services/paymentSettingsService
 */
import { getCustomerServiceWhatsApp, getSettingsByKeys } from '../../../shared/services/settingsService.js'
import { readSettingValue } from './settingValueReader.js'

/**
 * Payment-display settings (COD fee, service phone, wallet/InstaPay targets).
 * @returns {Promise<{ codFee: number, customerPhone: string, walletNumber: string, instapayAddress: string, instapayPhone: string }>}
 */
export async function fetchPaymentSettings() {
    const values = await getSettingsByKeys([
        'cod_fee',
        'customer_service_phone',
        'payment_wallet_number',
        'payment_instapay_address',
        'payment_instapay_phone',
    ])
    return {
        codFee: Number(values.cod_fee || 0),
        customerPhone: values.customer_service_phone || '01013857887',
        walletNumber: values.payment_wallet_number || '01013857887',
        instapayAddress: values.payment_instapay_address || '',
        instapayPhone: values.payment_instapay_phone || '',
    }
}

/**
 * @returns {Promise<number>} Cash-on-delivery fee (EGP).
 */
export async function fetchCodFee() {
    const value = await readSettingValue('cod_fee')
    return Number(value || 0)
}

/**
 * @returns {Promise<string>} Customer-service phone (shares the cached
 * request with the floating WhatsApp button).
 */
export async function fetchCustomerServicePhone() {
    // Shares the request (and its 5-minute cache) with the floating WhatsApp
    // button, which reads the same setting on the same page load.
    const value = await getCustomerServiceWhatsApp()
    return value || '01013857887'
}

/**
 * @returns {Promise<string>} Wallet number shown at checkout.
 */
export async function fetchWalletNumber() {
    const value = await readSettingValue('payment_wallet_number')
    return value || '01013857887'
}

/**
 * @returns {Promise<string>} InstaPay address shown at checkout (may be empty).
 */
export async function fetchInstaPayAddress() {
    const value = await readSettingValue('payment_instapay_address')
    return value || ''
}

/**
 * @returns {Promise<string>} InstaPay phone shown at checkout (may be empty).
 */
export async function fetchInstaPayPhone() {
    const value = await readSettingValue('payment_instapay_phone')
    return value || ''
}
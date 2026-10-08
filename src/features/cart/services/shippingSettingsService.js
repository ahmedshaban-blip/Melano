/**
 * Storefront shipping settings used by cart/checkout math.
 *
 * `fetchStorefrontSettings` and `fetchShippingFee` read through
 * `settingsService` (cached 5 minutes); the single-key accessors read the row
 * directly via `readSettingValue`.
 *
 * @module services/shippingSettingsService
 */
import { getSettingsByKeys } from '../../../shared/services/settingsService.js'
import { readSettingValue } from './settingValueReader.js'

/**
 * Storefront pricing settings used by cart/checkout math.
 * @returns {Promise<{ shippingFee: number, freeShippingThreshold: number, freeShippingActive: boolean }>}
 */
export async function fetchStorefrontSettings() {
    const values = await getSettingsByKeys(['shipping_fee', 'free_shipping_threshold', 'free_shipping_active'])
    return {
        shippingFee: Number(values.shipping_fee || 0),
        freeShippingThreshold: Number(values.free_shipping_threshold || 250),
        freeShippingActive: values.free_shipping_active !== 'false',
    }
}

/**
 * @returns {Promise<number>} Flat shipping fee (EGP).
 */
export async function fetchShippingFee() {
    const values = await getSettingsByKeys(['shipping_fee'])
    return Number(values.shipping_fee || 0)
}

/**
 * @returns {Promise<number>} Subtotal (EGP) at or above which shipping is free.
 */
export async function fetchFreeShippingThreshold() {
    const value = await readSettingValue('free_shipping_threshold')
    return Number(value || 250)
}

/**
 * @returns {Promise<boolean>} Whether the free-shipping rule is enabled.
 */
export async function fetchFreeShippingActive() {
    const value = await readSettingValue('free_shipping_active')
    return value !== 'false'
}
import { useEffect, useState } from 'react'
import { getCustomerServiceWhatsApp } from '../../../shared/services/settingsService.js'

const DEFAULT_SUPPORT_PHONE = '01013857887'

/**
 * Loads the customer-service WhatsApp number from settings, falling back to the
 * bundled default when the request fails.
 */
export function useSupportPhone() {
    const [supportPhone, setSupportPhone] = useState(DEFAULT_SUPPORT_PHONE)

    useEffect(() => {
        getCustomerServiceWhatsApp()
            .then((phone) => setSupportPhone(phone || DEFAULT_SUPPORT_PHONE))
            .catch((err) => console.error('Failed to load support phone:', err))
    }, [])

    return supportPhone
}

import { useEffect, useState } from 'react'
import { fetchStorefrontSettings } from '../services/cartService.js'

/**
 * Storefront shipping settings (fee, free-shipping threshold and toggle), with
 * safe defaults when the settings read fails.
 */
export function useCartSettings() {
    const [shippingFee, setShippingFee] = useState(0)
    const [freeShippingThreshold, setFreeShippingThreshold] = useState(250)
    const [freeShippingActive, setFreeShippingActive] = useState(true)

    useEffect(() => {
        let isMounted = true

        fetchStorefrontSettings()
            .then(({ shippingFee: fee, freeShippingThreshold: threshold, freeShippingActive: active }) => {
                if (!isMounted) return
                setShippingFee(fee)
                setFreeShippingThreshold(threshold)
                setFreeShippingActive(active)
            })
            .catch(() => {
                if (!isMounted) return
                setShippingFee(0)
                setFreeShippingThreshold(250)
                setFreeShippingActive(true)
            })

        return () => {
            isMounted = false
        }
    }, [])

    return { shippingFee, freeShippingThreshold, freeShippingActive }
}

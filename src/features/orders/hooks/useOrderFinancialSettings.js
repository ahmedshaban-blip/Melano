import { useEffect, useState } from 'react'
import { fetchOrderFinancialSettings } from '../services/orderFinancialsService.js'

/**
 * Loads the live store shipping/COD fees once on mount, with the same
 * defaults and cancellation guard the order modals always used inline.
 */
export function useOrderFinancialSettings() {
  const [financialSettings, setFinancialSettings] = useState({ shippingFee: 50, codFee: 15 })

  useEffect(() => {
    let isMounted = true
    fetchOrderFinancialSettings().then((settings) => {
      if (isMounted) {
        setFinancialSettings(settings)
      }
    })
    return () => {
      isMounted = false
    }
  }, [])

  return financialSettings
}

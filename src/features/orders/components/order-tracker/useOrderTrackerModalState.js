import { useEffect, useState } from 'react'
import { getCustomerServiceWhatsApp } from '../../../../shared/services/settingsService.js'
import { normalizeWhatsAppPhone } from '../../../../shared/utils/whatsapp.js'
import { fetchOrderFinancialSettings } from '../../services/orderFinancialsService.js'

/**
 * Owns the tracker modal's support phone, re-order flag and live store
 * financial settings, loaded together in the single mount effect the modal
 * always ran inline.
 */
export function useOrderTrackerModalState() {
  const [supportPhone, setSupportPhone] = useState(null)
  const [isReordering, setIsReordering] = useState(false)
  const [financialSettings, setFinancialSettings] = useState({ shippingFee: 50, codFee: 15 })

  // Fetch Admin Customer Service Phone & Supabase Settings (cod_fee, shipping_fee)
  useEffect(() => {
    let isMounted = true
    getCustomerServiceWhatsApp()
      .then((val) => {
        if (isMounted) {
          setSupportPhone(normalizeWhatsAppPhone(val))
        }
      })
      .catch(() => {
        if (isMounted) {
          setSupportPhone(null)
        }
      })

    fetchOrderFinancialSettings().then((settings) => {
      if (isMounted) {
        setFinancialSettings(settings)
      }
    })

    return () => {
      isMounted = false
    }
  }, [])

  return { supportPhone, isReordering, setIsReordering, financialSettings }
}

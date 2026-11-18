import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { usePwaBannerClearance } from '../hooks/usePwaBannerClearance.js'
import { getCustomerServiceWhatsApp } from '../services/settingsService.js'
import { normalizeWhatsAppPhone } from '../utils/whatsapp.js'

export default function FloatingWhatsAppButton() {
  const { pathname } = useLocation()
  const [phone, setPhone] = useState(null)

  const isAdminRoute = pathname.startsWith('/admin')

  useEffect(() => {
    let isMounted = true

    if (isAdminRoute) {
      return undefined
    }

    getCustomerServiceWhatsApp()
      .then((value) => {
        if (isMounted) {
          setPhone(normalizeWhatsAppPhone(value))
        }
      })
      .catch(() => {
        if (isMounted) {
          setPhone(null)
        }
      })

    return () => {
      isMounted = false
    }
  }, [isAdminRoute])

  usePwaBannerClearance(phone, isAdminRoute)

  if (isAdminRoute || !phone) {
    return null
  }

  return (
    <a
      className="floating-whatsapp-button"
      href={`https://wa.me/${phone}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="تواصل عبر واتساب"
    >
      <img src="/whatsapp.png" alt="تواصل عبر واتساب" />
    </a>
  )
}

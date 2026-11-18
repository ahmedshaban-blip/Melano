import { useState } from 'react'
import { submitAvailabilityRequest } from '../../availability/index.js'
import { normalizeEgyptianPhone } from '../../availability/index.js'
import { useAvailabilityRequestEffects } from './useAvailabilityRequestEffects.js'

export function useSearchAvailabilityRequest({ user, isLoadingSession, location, navigate, query, searchParams, setSearchParams }) {
  const [notice, setNotice] = useState('')
  const [isRequestFormOpen, setIsRequestFormOpen] = useState(false)
  const [requestPhone, setRequestPhone] = useState('')
  const [hasConsented, setHasConsented] = useState(false)
  const [requestError, setRequestError] = useState('')
  const [isRequestSubmitting, setIsRequestSubmitting] = useState(false)

  useAvailabilityRequestEffects({
    user,
    isRequestFormOpen,
    requestPhone,
    setRequestPhone,
    searchParams,
    setSearchParams,
    setIsRequestFormOpen,
  })

  const openAvailabilityRequest = () => {
    if (isLoadingSession) return
    if (!user) {
      const returnTo = `${location.pathname}${location.search}${location.search ? '&' : '?'}notify=1`
      navigate(`/login?returnTo=${encodeURIComponent(returnTo)}`)
      return
    }
    setRequestError('')
    setIsRequestFormOpen(true)
  }

  const handleAvailabilitySubmit = async (event) => {
    event.preventDefault()
    const normalizedPhone = normalizeEgyptianPhone(requestPhone)
    if (!normalizedPhone) {
      setRequestError('أدخلي رقماً مصرياً صحيحاً مثل 01012345678.')
      return
    }
    if (!hasConsented) {
      setRequestError('يرجى الموافقة على استخدام رقمكِ للتواصل.')
      return
    }
    setIsRequestSubmitting(true)
    setRequestError('')
    try {
      await submitAvailabilityRequest({ query, phone: normalizedPhone, consented: hasConsented })
      setIsRequestFormOpen(false)
      setNotice('تم تسجيل طلبكِ. سنتواصل معكِ عند توفر المنتج.')
    } catch (error) {
      setRequestError(error.message)
    } finally {
      setIsRequestSubmitting(false)
    }
  }

  const handleOutOfStockNotice = (productTitle) => {
    setNotice(`تم تسجيل اهتمامك بـ ${productTitle}. سنتابع التوفر يدوياً.`)
  }

  return {
    notice,
    setNotice,
    isRequestFormOpen,
    setIsRequestFormOpen,
    requestPhone,
    setRequestPhone,
    hasConsented,
    setHasConsented,
    requestError,
    isRequestSubmitting,
    openAvailabilityRequest,
    handleAvailabilitySubmit,
    handleOutOfStockNotice,
  }
}

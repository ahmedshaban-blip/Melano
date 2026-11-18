import { useCallback, useEffect, useState } from 'react'
import {
  removeAvailabilityRequestChannel,
  fetchAvailabilityRequests,
  subscribeToAvailabilityRequests,
} from '../../../availability/index.js'

/**
 * Availability requests list + realtime subscription. Only loads while the
 * `requests` tab is active.
 */
export function useAvailabilityRequests(activeTab) {
  const [requests, setRequests] = useState([])
  const [requestStatus, setRequestStatus] = useState('new')
  const [requestError, setRequestError] = useState('')

  const loadRequests = useCallback(async () => {
    try {
      setRequestError('')
      setRequests(await fetchAvailabilityRequests(requestStatus))
    } catch (error) {
      setRequestError(error.message || 'تعذر تحميل طلبات الإبلاغ.')
    }
  }, [requestStatus])

  useEffect(() => {
    if (activeTab !== 'requests') return undefined
    // جلب أولي من نظام خارجي (Supabase) + اشتراك realtime — external sync.
    // setState داخل callback الاشتراك مشروع؛ السطر التالي للجلب الأولي فقط.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadRequests()
    const channel = subscribeToAvailabilityRequests(loadRequests)
    return () => { removeAvailabilityRequestChannel(channel) }
  }, [activeTab, loadRequests])

  return { requests, requestStatus, setRequestStatus, requestError, setRequestError, loadRequests }
}

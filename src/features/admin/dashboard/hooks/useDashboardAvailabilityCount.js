import { useEffect, useState } from 'react'
import { fetchNewAvailabilityRequestCount, removeAvailabilityRequestChannel, subscribeToAvailabilityRequests } from '../../../availability/index.js'

export function useDashboardAvailabilityCount() {
  const [newAvailabilityRequests, setNewAvailabilityRequests] = useState(0)

  useEffect(() => {
    const refreshCount = () => fetchNewAvailabilityRequestCount().then(setNewAvailabilityRequests).catch(() => { })
    refreshCount()
    const channel = subscribeToAvailabilityRequests(refreshCount)
    return () => { removeAvailabilityRequestChannel(channel) }
  }, [])

  return newAvailabilityRequests
}

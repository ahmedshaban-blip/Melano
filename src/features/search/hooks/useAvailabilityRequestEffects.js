import { useEffect } from 'react'
import { fetchCustomerPhone } from '../../availability/index.js'
import { updateSearchParams } from '../utils/searchResultsHelpers.js'

export function useAvailabilityRequestEffects({
  user,
  isRequestFormOpen,
  requestPhone,
  setRequestPhone,
  searchParams,
  setSearchParams,
  setIsRequestFormOpen,
}) {
  useEffect(() => {
    if (!user || !isRequestFormOpen || requestPhone) return
    fetchCustomerPhone(user.id)
      .then((phone) => setRequestPhone(phone))
      .catch(() => { })
  }, [isRequestFormOpen, requestPhone, user, setRequestPhone])

  useEffect(() => {
    if (user && searchParams.get('notify') === '1') {
      setIsRequestFormOpen(true)
      updateSearchParams(searchParams, setSearchParams, { notify: '' })
    }
  }, [searchParams, setSearchParams, user, setIsRequestFormOpen])
}

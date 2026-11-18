import { useState } from 'react'
import { toggleStatusParam, withStatusParam } from './orderUrlParams.js'

/**
 * Toggling the active status chip falls back to 'all' when the same status is
 * re-selected, and the URL is always kept in sync with the local filter.
 */
export function useOrdersStatusFilter(searchParams, setSearchParams) {
  const [localStatusFilter, setLocalStatusFilter] = useState('all')
  const statusFilter = searchParams.get('status') || localStatusFilter

  const setStatusFilter = (nextStatus) => {
    const targetStatus = toggleStatusParam(nextStatus, statusFilter)
    setLocalStatusFilter(targetStatus)
    setSearchParams(withStatusParam(searchParams, targetStatus), { replace: true })
  }

  return { statusFilter, setStatusFilter }
}

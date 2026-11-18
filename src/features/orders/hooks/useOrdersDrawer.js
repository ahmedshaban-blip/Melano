import { useEffect, useState } from 'react'
import { findOrderByTargetParams, hasOrderTargetParam, withoutOrderTargetParams } from './orderUrlParams.js'

/** Owns the selected order + drawer, including the URL deep-link effect. */
export function useOrdersDrawer({ orders, searchParams, setSearchParams, location }) {
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)

  // React to URL query params changes (e.g. from Command Palette or direct links)
  useEffect(() => {
    const found = findOrderByTargetParams(orders, searchParams)
    if (found) {
      // مزامنة مع نظام خارجي (URL deep-link عبر ?orderId=) — external sync, not render-derived state.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSelectedOrder(found)
      setIsDrawerOpen(true)
    }
  }, [location.search, orders, searchParams])

  const handleSetIsDrawerOpen = (open) => {
    setIsDrawerOpen(open)
    if (!open && hasOrderTargetParam(searchParams)) {
      setSearchParams(withoutOrderTargetParams(searchParams), { replace: true })
    }
  }

  const rowClicked = (order) => {
    setSelectedOrder(order)
    setIsDrawerOpen(true)
  }

  return { selectedOrder, setSelectedOrder, isDrawerOpen, setIsDrawerOpen: handleSetIsDrawerOpen, rowClicked }
}

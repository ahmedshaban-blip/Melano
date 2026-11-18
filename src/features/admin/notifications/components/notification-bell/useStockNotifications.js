import { useState, useEffect, useRef } from 'react'
import { fetchStockNotifications } from '../../services/stockNotificationService.js'

/**
 * Stock-alert data + dropdown open state for the notification bell. Kept out of
 * the component so the bell stays a thin renderer.
 */
export function useStockNotifications() {
  const [isOpen, setIsOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState({ notifications: [], totalAlerts: 0, outOfStockCount: 0, lowStockCount: 0 })
  const dropdownRef = useRef(null)

  const loadNotifications = async (showLoading = true) => {
    if (showLoading) setLoading(true)
    try {
      const result = await fetchStockNotifications()
      setData(result)
    } finally {
      if (showLoading) setLoading(false)
    }
  }

  useEffect(() => {
    let isMounted = true
    async function init() {
      const result = await fetchStockNotifications()
      if (isMounted) setData(result)
    }
    init()

    const interval = setInterval(() => {
      loadNotifications(false)
    }, 60000)

    return () => {
      isMounted = false
      clearInterval(interval)
    }
  }, [])

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return { isOpen, setIsOpen, loading, data, dropdownRef, loadNotifications }
}

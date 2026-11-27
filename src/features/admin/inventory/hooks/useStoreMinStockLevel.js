import { useEffect, useState } from 'react'
import { DEFAULT_MIN_STOCK, fetchInventoryMinStockLevel } from '../../../catalog/index.js'

/**
 * Loads the store-wide `settings.min_stock_level` for the product form so the
 * threshold field can show the inherited value as its placeholder.
 * Falls back to `DEFAULT_MIN_STOCK` on any read failure.
 */
export function useStoreMinStockLevel() {
  const [storeMinStockLevel, setStoreMinStockLevel] = useState(DEFAULT_MIN_STOCK)

  useEffect(() => {
    let isMounted = true
    fetchInventoryMinStockLevel().then((level) => {
      if (isMounted) {
        setStoreMinStockLevel(level)
      }
    })
    return () => {
      isMounted = false
    }
  }, [])

  return storeMinStockLevel
}

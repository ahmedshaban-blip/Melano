import { useCallback, useEffect, useState } from 'react'
import {
  inventoryProductFromRow,
  productRows,
} from '../../../catalog/index.js'
import { getInventoryLoadErrorMessage } from './inventoryDataTransforms.js'

/**
 * Loads the inventory rows and maps them to the admin view model.
 *
 * The mount effect and the refresh used by the discount actions share one
 * fetch so a refresh path can never drift from the initial load.
 */
export function useInventoryProducts() {
  const [products, setProducts] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')

  const fetchInventoryProducts = useCallback(async () => {
    const inventoryRows = await productRows()
    return inventoryRows.map(inventoryProductFromRow)
  }, [])

  const loadProducts = useCallback(async () => {
    try {
      setProducts(await fetchInventoryProducts())
    } catch (productsLoadError) {
      setErrorMessage(getInventoryLoadErrorMessage(productsLoadError))
    } finally {
      setIsLoading(false)
    }
  }, [fetchInventoryProducts])

  // After a delete we already know the row is gone, so drop it locally instead
  // of refetching the whole inventory list. Returning `prev` when the row is
  // absent keeps React from re-rendering on a no-op.
  const removeProduct = useCallback((productId) => {
    setProducts(prev => (prev.some(row => row.id === productId)
      ? prev.filter(row => row.id !== productId)
      : prev))
  }, [])

  useEffect(() => {
    let isMounted = true
    async function init() {
      try {
        const inventoryProducts = await fetchInventoryProducts()
        if (isMounted) {
          setProducts(inventoryProducts)
        }
      } catch (productsLoadError) {
        if (isMounted) {
          setErrorMessage(getInventoryLoadErrorMessage(productsLoadError))
        }
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }
    init()
    return () => {
      isMounted = false
    }
  }, [fetchInventoryProducts])

  return { products, isLoading, errorMessage, loadProducts, removeProduct }
}
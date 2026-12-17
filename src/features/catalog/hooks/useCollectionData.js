import { useEffect, useMemo, useState } from 'react'
import { activeProductRows } from '../services/productService.js'

export function useCollectionData() {
  const [products, setProducts] = useState([])
  // Brands are derived from the loaded products instead of a separate query,
  // so the products table is read once per page load.
  const allBrands = useMemo(() => {
    const seen = new Map()
    for (const product of products) {
      const brand = typeof product.brand === 'string' ? product.brand.trim() : ''
      if (!brand) continue
      const key = brand.toLowerCase()
      if (!seen.has(key)) seen.set(key, brand)
    }
    return [...seen.values()].sort()
  }, [products])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  useEffect(() => {
    let isMounted = true

    async function loadActiveProducts() {
      try {
        const activeProducts = await activeProductRows()
        if (isMounted) {
          setProducts(activeProducts)
        }
      } catch (productsLoadError) {
        if (isMounted) {
          setErrorMessage(productsLoadError.message || 'تعذر تحميل المنتجات.')
        }
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }

    loadActiveProducts()

    return () => {
      isMounted = false
    }
  }, [])

  return {
    products,
    allBrands,
    isLoading,
    errorMessage,
  }
}

import { useState } from 'react'
import { updateDashboardStock } from '../services/dashboardService.js'

export function useDashboardRestock(setRefreshKey) {
  const [selectedRestockProduct, setSelectedRestockProduct] = useState(null)
  const [restockAmount, setRestockAmount] = useState(10)
  const [isUpdatingStock, setIsUpdatingStock] = useState(false)
  const [stockError, setStockError] = useState('')

  const handleSaveStock = async () => {
    if (!selectedRestockProduct) return
    setIsUpdatingStock(true)
    setStockError('')
    try {
      const newQty = selectedRestockProduct.quantity + Number(restockAmount)
      const { error } = await updateDashboardStock(selectedRestockProduct.id, newQty)

      if (error) throw error

      alert('تم تحديث كمية المخزون بنجاح.')
      setRefreshKey(prev => prev + 1)
      setSelectedRestockProduct(null)
    } catch (err) {
      console.error(err)
      setStockError('تعذر تحديث كمية المخزون: ' + err.message)
    } finally {
      setIsUpdatingStock(false)
    }
  }

  return {
    selectedRestockProduct, setSelectedRestockProduct, restockAmount, setRestockAmount,
    isUpdatingStock, stockError, handleSaveStock,
  }
}

import { useState } from 'react'
import { restockProduct as applyRestockToInventory } from '../../../../features/admin/inventory/index.js'
import { productRow, dashboardProductFromRow } from '../../../../features/catalog/index.js'
import { fallbackRestockProduct, notificationProductId } from '../adminNotificationProduct.js'

// The restock dialog opened from an admin notification: the product, the amount
// typed, the in-flight flag and any error, plus the two handlers AdminLayout
// wires to the bell and the modal.
export function useAdminRestockFlow() {
  const [restockProduct, setRestockProduct] = useState(null)
  const [restockAmount, setRestockAmount] = useState(10)
  const [isUpdatingStock, setIsUpdatingStock] = useState(false)
  const [stockError, setStockError] = useState('')

  const handleNotificationClick = async (item) => {
    const productId = notificationProductId(item)
    if (!productId) return
    try {
      const prodRow = await productRow(productId)
      if (prodRow) {
        setRestockProduct(dashboardProductFromRow(prodRow))
      } else {
        setRestockProduct(fallbackRestockProduct({ productId, ...item }))
      }
    } catch {
      setRestockProduct(fallbackRestockProduct({ productId, ...item }))
    }
  }

  const handleSaveStock = async () => {
    if (!restockProduct) return
    setIsUpdatingStock(true)
    setStockError('')
    try {
      await applyRestockToInventory(restockProduct.id, restockProduct.quantity, restockAmount)
      setRestockProduct(null)
      window.location.reload()
    } catch (err) {
      console.error('Error updating stock from AdminLayout:', err)
      setStockError(err.message || 'تعذر تحديث المخزون')
    } finally {
      setIsUpdatingStock(false)
    }
  }

  return {
    handleNotificationClick,
    dialogProps: {
      product: restockProduct,
      restockAmount,
      setRestockAmount,
      isUpdatingStock,
      stockError,
      onClose: () => setRestockProduct(null),
      onSaveStock: handleSaveStock,
    },
  }
}

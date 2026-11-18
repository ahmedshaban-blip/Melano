import { useState } from 'react'

export function useRestockAmountState(product, restockAmount, setRestockAmount) {
  const currentQty = product ? Number(product.quantity || 0) : 0
  const [prevProduct, setPrevProduct] = useState(product)
  const [totalTargetQty, setTotalTargetQty] = useState(
    () => currentQty + Number(restockAmount || 0)
  )

  if (product !== prevProduct) {
    setPrevProduct(product)
    setTotalTargetQty(currentQty + Number(restockAmount || 0))
  }

  const setTargetFromAmount = (amount) => {
    setRestockAmount(amount)
    setTotalTargetQty(currentQty + amount)
  }

  const handleTotalQtyChange = (e) => {
    const val = parseInt(e.target.value, 10)
    if (isNaN(val)) {
      setTotalTargetQty('')
      return
    }
    setTotalTargetQty(val)
    setRestockAmount(Math.max(0, val - currentQty))
  }

  const handleAdditiveInput = (rawValue) => {
    const val = Math.max(0, parseInt(rawValue, 10) || 0)
    setRestockAmount(val)
    setTotalTargetQty(currentQty + val)
  }

  return {
    currentQty,
    totalTargetQty,
    handleTotalQtyChange,
    handleAdditiveInput,
    decrement: () => setTargetFromAmount(Math.max(0, Number(restockAmount || 0) - 1)),
    increment: () => setTargetFromAmount(Number(restockAmount || 0) + 1),
    setTargetFromAmount,
  }
}

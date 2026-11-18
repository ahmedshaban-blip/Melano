export function getActiveItems(quickBuyId, quickBuyProduct, selectedItems) {
  if (quickBuyId) {
    if (quickBuyProduct) {
      return [
        {
          id: `quick-buy-${quickBuyProduct.id}`,
          product: quickBuyProduct,
          quantity: 1,
          detail: 'شراء سريع',
        },
      ]
    }
    return []
  }
  return selectedItems
}

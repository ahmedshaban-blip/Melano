import { productCardFromRow, productRow } from '../../features/catalog/index.js'
import { addWishlistItem } from '../../features/wishlist/index.js'

export async function resumePendingAuthAction({ type, productId, user, addItem, navigate }) {
  if (!type || !productId || !user) return

  if (type === 'ADD_TO_CART') {
    const row = await productRow(productId)
    if (row) {
      const product = productCardFromRow(row)
      await addItem(product)
      navigate('/cart')
    }
    return
  }

  if (type === 'ADD_TO_WISHLIST') {
    await addWishlistItem({ productId, userId: user.id })
    navigate('/wishlist')
    return
  }

  if (type === 'QUICK_BUY') {
    navigate(`/checkout/payment?quick_buy=${productId}`)
  }
}

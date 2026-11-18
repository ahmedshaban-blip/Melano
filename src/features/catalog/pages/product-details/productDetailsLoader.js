import { activeProductRows, productRow } from '../../services/productService.js'
import { buildRelatedProducts } from './buildRelatedProducts.js'
import { formatProductDetail } from './productDetailsDerivations.js'

export async function loadProductDetails(
  productId,
  { isMounted, setProduct, setLoading, setError, setRelatedProducts },
) {
  try {
    const prodData = await productRow(productId)
    if (!isMounted()) return

    if (!prodData || prodData.status !== 'نشط') {
      setError('عذراً، هذا المنتج غير متوفر حالياً.')
      setProduct(null)
      return
    }

    const formatted = formatProductDetail(prodData)
    setProduct(formatted)

    // Load related products
    try {
      const activeRows = await activeProductRows()
      if (!isMounted()) return

      setRelatedProducts(buildRelatedProducts(activeRows, prodData))
    } catch (err) {
      console.error('Failed to load related products:', err)
    }
  } catch (err) {
    if (isMounted()) {
      setError(err.message || 'تعذر تحميل تفاصيل المنتج.')
    }
  } finally {
    if (isMounted()) {
      setLoading(false)
    }
  }
}

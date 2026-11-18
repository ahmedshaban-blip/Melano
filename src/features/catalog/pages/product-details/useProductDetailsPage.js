import { useMemo } from 'react'
import { useSeo } from '../../../../shared/hooks/useSeo.js'
import { productCardFromRow } from '../../services/productService.js'
import { buildImageList, productDiscountInfo } from './productDetailsDerivations.js'
import { createProductActions } from './productDetailsActions.js'
import { resolveProductDetailsCommerce } from './resolveProductDetailsCommerce.js'
import { productDetailsSeoArgs } from './productDetailsSeo.js'
import { buildProductDetailsViewProps } from './productDetailsViewProps.js'
import { useProductDetails } from './useProductDetails.js'

export function useProductDetailsPage(productId, commerce) {
  const details = useProductDetails(productId)
  const { product, loading, error } = details
  const resolved = resolveProductDetailsCommerce(commerce)

  useSeo(productDetailsSeoArgs(product))

  const images = useMemo(() => buildImageList(product), [product])
  const formattedRelated = useMemo(
    () => details.relatedProducts.map(productCardFromRow),
    [details.relatedProducts],
  )

  const { hasDiscount, discountPercent } = productDiscountInfo(product)
  const isMainProductWishlisted = product ? resolved.wishlistProductIdSet.has(product.id) : false

  const actions = createProductActions({
    product,
    quantity: details.quantity,
    isWishlistPending: resolved.isWishlistPending,
    setStatusMessage: details.setStatusMessage,
    clearStatusMessage: resolved.clearStatusMessage,
    handleAddToCartClick: resolved.handleAddToCartClick,
    handleWishlistClick: resolved.handleWishlistClick,
    handleQuickBuyClick: resolved.handleQuickBuyClick,
  })

  const viewProps = buildProductDetailsViewProps({
    details,
    product,
    commerce: resolved,
    images,
    formattedRelated,
    hasDiscount,
    discountPercent,
    isMainProductWishlisted,
    actions,
  })

  return { product, loading, error, viewProps }
}

import { useEffect, useMemo } from 'react'
import { useSeo } from '../../../../shared/hooks/useSeo.js'
import { SITE_URL } from '../../../../shared/constants/site.js'
import { applyStructuredData, breadcrumbSchema, productSchema } from '../../../../shared/hooks/schemaMarkup.js'
import { productAbsoluteUrl } from '../../../../shared/utils/productSlug.js'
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

  // Product + Breadcrumb structured data, keyed to the loaded product so the
  // graph is replaced (never merged) as the shopper moves between products.
  useEffect(() => {
    const schema = productSchema(product)
    if (!schema) {
      applyStructuredData(null)
      return
    }
    applyStructuredData({
      '@context': 'https://schema.org',
      '@graph': [
        schema,
        breadcrumbSchema([
          { name: 'الرئيسية', url: `${SITE_URL}/` },
          { name: 'المجموعة', url: `${SITE_URL}/collection` },
          { name: product.title, url: productAbsoluteUrl(product, SITE_URL) },
        ]),
      ],
    })
    return () => applyStructuredData(null)
  }, [product])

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

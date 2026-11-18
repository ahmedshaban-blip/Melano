import { productImageUrlFallback } from '../../services/productService.js'

export function formatProductDetail(prodData) {
  return {
    ...prodData,
    imageUrl: prodData.image_urls?.[0] || productImageUrlFallback(),
    imageAlt: prodData.title,
  }
}

export function buildImageList(product) {
  if (product?.image_urls && product.image_urls.length > 0) {
    return product.image_urls
  }
  return [product?.imageUrl || productImageUrlFallback()]
}

export function productDiscountInfo(product) {
  const hasDiscount = product && product.original_price && Number(product.original_price) > Number(product.price)
  const discountPercent = hasDiscount
    ? Math.round(((Number(product.original_price) - Number(product.price)) / Number(product.original_price)) * 100)
    : 0
  return { hasDiscount, discountPercent }
}

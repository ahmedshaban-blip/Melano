import { SITE_URL } from '../../../../shared/constants/site.js'
import { productAbsoluteUrl } from '../../../../shared/utils/productSlug.js'

export function productDetailsSeoArgs(product) {
  return {
    title: product ? product.title : 'جاري التحميل...',
    description: product
      ? (product.description ? product.description.substring(0, 160) : product.title)
      : 'جاري تحميل تفاصيل المنتج من ميلانو لمستحضرات التجميل الفاخرة.',
    canonicalUrl: product ? productAbsoluteUrl(product, SITE_URL) : undefined,
    ogType: 'product',
    ogImage: product ? (product.imageUrl || product.image_urls?.[0]) : undefined,
  }
}

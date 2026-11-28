import { SITE_URL } from '../constants/site.js'
import { productAbsoluteUrl } from '../utils/productSlug.js'

export function breadcrumbSchema(items) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  }
}

/**
 * Availability follows schema.org's Offer vocabulary. Prefer the real stock
 * count; fall back to the Arabic status label the admin table uses.
 */
function offerAvailability(product) {
  const quantity = Number(product?.quantity)
  if (Number.isFinite(quantity) && quantity <= 0) return 'https://schema.org/OutOfStock'
  const status = String(product?.status ?? '').trim()
  if (status.includes('نفد') || /out.?of.?stock/i.test(status)) return 'https://schema.org/OutOfStock'
  return 'https://schema.org/InStock'
}

function productImages(product) {
  const image = []
  if (product.imageUrl) image.push(product.imageUrl)
  if (Array.isArray(product.image_urls)) image.push(...product.image_urls.filter(Boolean))
  return image
}

export function productSchema(product) {
  if (!product) return null
  const price = Number(product.price)
  if (!Number.isFinite(price)) return null

  const url = productAbsoluteUrl(product, SITE_URL)
  const schema = {
    '@type': 'Product',
    '@id': url,
    name: product.title,
    url,
    description: product.description ? product.description.substring(0, 500) : product.title,
    image: productImages(product),
    brand: { '@type': 'Brand', name: product.brand || 'MELANO' },
    offers: {
      '@type': 'Offer',
      url,
      priceCurrency: 'EGP',
      price: price.toFixed(2),
      availability: offerAvailability(product),
    },
  }
  if (product.category) schema.category = product.category
  return schema
}

export function productDetailsSeoArgs(product) {
  return {
    title: product ? product.title : 'جاري التحميل...',
    description: product
      ? (product.description ? product.description.substring(0, 160) : product.title)
      : 'جاري تحميل تفاصيل المنتج من ميلانو لمستحضرات التجميل الفاخرة.',
    canonicalUrl: product ? `https://melano.store/product/${product.id}` : undefined,
    ogType: 'product',
    ogImage: product ? (product.imageUrl || product.image_urls?.[0]) : undefined,
  }
}

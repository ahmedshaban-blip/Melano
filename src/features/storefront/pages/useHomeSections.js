import { useMemo } from 'react'
import { productCardFromRow } from '../../catalog/index.js'

const categoryImageMap = {
  'العناية بالبشرة': 'skincare',
  'مكياج': 'makeup',
  'المكياج': 'makeup',
  'عطور': 'fragrance',
  'العطور': 'fragrance',
  'العناية بالشعر': 'hair',
  'مستلزمات الأطفال': 'kids',
  'مستلزمات الاطفال': 'kids',
  'إكسسوارات': 'accessories',
  'الإكسسوارات': 'accessories',
}

export function useHomeSections(products) {
  /* Derived from `products` alone, so this recomputes when the product rows
     change and never when cart, wishlist or hover state does. It used to run on
     every render: `productCardFromRow` formats currency per card, and the
     measured profile had formatCurrency at 155ms of self time in one load. */
  return useMemo(() => {
    // Process arrivals (newest 4 products)
    const dynamicArrivals = products.slice(0, 4).map(productCardFromRow)

    // Process sale items (products with original_price > price, max 4)
    const dynamicSaleItems = products
      .filter((p) => p.original_price && Number(p.original_price) > Number(p.price))
      .slice(0, 4)
      .map(productCardFromRow)

    // Extract unique categories from products
    const uniqueCategories = [...new Set(products.map((p) => p.category))].filter(Boolean)

    const dynamicCategories = uniqueCategories.map((catName) => {
      const image = categoryImageMap[catName] || 'skincare'
      let cta = 'اكتشفي المجموعة'
      if (catName.includes('بشرة') || catName.includes('البشرة')) {
        cta = 'اكتشفي الروتين'
      } else if (catName.includes('مكياج') || catName.includes('المكياج')) {
        cta = 'اكتشفي الفن'
      } else if (catName.includes('عطور') || catName.includes('العطور')) {
        cta = 'استشعري الأناقة'
      } else if (catName.includes('شعر') || catName.includes('الشعر')) {
        cta = 'تألقي بجمال شعرك'
      }

      return {
        id: catName,
        title: catName,
        cta,
        image,
      }
    })
    return { dynamicArrivals, dynamicSaleItems, dynamicCategories }
  }, [products])
}

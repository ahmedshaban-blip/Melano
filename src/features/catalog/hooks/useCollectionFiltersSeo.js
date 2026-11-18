import { useMemo } from 'react'
import { useSeo } from '../../../shared/hooks/useSeo.js'

export function useCollectionFiltersSeo(selectedCategories, selectedBrands) {
  const dynamicSeoTitle = useMemo(() => {
    if (selectedCategories.length === 1) {
      return `مستحضرات ${selectedCategories[0]}`
    }
    if (selectedBrands.length === 1) {
      return `ماركة ${selectedBrands[0]}`
    }
    return 'المجموعة الكاملة'
  }, [selectedCategories, selectedBrands])

  const dynamicSeoDescription = useMemo(() => {
    if (selectedCategories.length === 1) {
      return `تصفحي أحدث مستحضرات ${selectedCategories[0]} الفاخرة من متجر ميلانو. منتجات تجميل وعناية أصلية وعالية الجودة.`
    }
    return 'تصفحي مجموعتنا الكاملة من مستحضرات التجميل والعناية بالبشرة والشعر والعطور الفاخرة في متجر ميلانو.'
  }, [selectedCategories])

  useSeo({
    title: dynamicSeoTitle,
    description: dynamicSeoDescription,
    canonicalUrl: 'https://melano.store/collection',
  })

  return dynamicSeoTitle
}

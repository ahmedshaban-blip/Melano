import { useState } from 'react'

/** Owns the editable product fields, tags, tag input, and custom-brand flag. */
export function useProductFormFields() {
  const [formData, setFormData] = useState({
    title: '',
    category: 'العناية بالبشرة',
    brand: 'شيجلام',
    description: '',
    price: '',
    originalPrice: '',
    quantity: '100',
    minStockLevel: '5',
    collection: 'مجموعة الصيف',
    status: 'نشط'
  })

  const [tags, setTags] = useState(['نباتي', 'طبيعي', 'فاخر'])
  const [tagInput, setTagInput] = useState('')
  const [isCustomBrand, setIsCustomBrand] = useState(false)

  return { formData, setFormData, tags, setTags, tagInput, setTagInput, isCustomBrand, setIsCustomBrand }
}

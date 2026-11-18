import { customBrandOptionValue } from './productFormConstants.js'

/** Turns the product form's field/brand/tag events into state updates. */
export function createProductFormFieldActions({ formData, setFormData, tags, setTags, tagInput, setTagInput, setIsCustomBrand }) {
  const inputChanged = (e) => {
    const { name, value } = e.target
    setFormData({
      ...formData,
      [name]: value
    })
  }

  const brandSelectionChanged = (e) => {
    const { value } = e.target
    if (value === customBrandOptionValue) {
      setIsCustomBrand(true)
      setFormData({ ...formData, brand: '' })
      return
    }
    setIsCustomBrand(false)
    setFormData({ ...formData, brand: value })
  }

  const tagSubmitted = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      const trimmed = tagInput.trim()
      if (trimmed && !tags.includes(trimmed)) {
        setTags([...tags, trimmed])
        setTagInput('')
      }
    }
  }

  const tagRemoved = (tagToRemove) => {
    setTags(tags.filter(t => t !== tagToRemove))
  }

  return { inputChanged, brandSelectionChanged, tagSubmitted, tagRemoved }
}

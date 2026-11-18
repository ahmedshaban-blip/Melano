import { useEffect } from 'react'
import { productFormFromRow, productImageUrlFallback, productRow } from '../../../catalog/index.js'
import { defaultBrandOptions } from './productFormConstants.js'

/** Loads the existing product into the form when editing. */
export function useProductFormLoad({ isEditMode, productId, fields, image, status }) {
  const { setFormData, setIsCustomBrand, setTags } = fields
  const { setExternalImageUrl, setImagePreviewUrl } = image
  const { setErrorMessage, setIsLoadingProduct } = status

  useEffect(() => {
    let isMounted = true

    async function loadProductForEdit() {
      if (!isEditMode) return

      try {
        const existingProduct = await productRow(productId)
        if (isMounted) {
          const firstImageUrl = existingProduct.image_urls?.[0] || ''
          const existingProductForm = productFormFromRow(existingProduct)
          setFormData(existingProductForm)
          setIsCustomBrand(!defaultBrandOptions.includes(existingProductForm.brand))
          setTags(existingProduct.tags || [])
          setExternalImageUrl(firstImageUrl)
          setImagePreviewUrl(firstImageUrl || productImageUrlFallback())
        }
      } catch (productLoadError) {
        if (isMounted) {
          setErrorMessage(productLoadError.message || 'تعذر تحميل بيانات المنتج.')
        }
      } finally {
        if (isMounted) {
          setIsLoadingProduct(false)
        }
      }
    }

    loadProductForEdit()

    return () => {
      isMounted = false
    }
  }, [isEditMode, productId, setFormData, setIsCustomBrand, setTags, setExternalImageUrl, setImagePreviewUrl, setErrorMessage, setIsLoadingProduct])
}

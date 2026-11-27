import { useNavigate, useParams } from 'react-router-dom'
import { useProductFormFields } from './useProductFormFields.js'
import { useProductFormImage } from './useProductFormImage.js'
import { useProductFormStatus } from './useProductFormStatus.js'
import { useProductFormLoad } from './useProductFormLoad.js'
import { useStoreMinStockLevel } from './useStoreMinStockLevel.js'
import { createProductFormFieldActions } from './productFormFieldActions.js'
import { useProductFormSubmit } from './useProductFormSubmit.js'

export { defaultBrandOptions, customBrandOptionValue } from './productFormConstants.js'
export { isValidHttpUrl } from './productFormUrl.js'

/**
 * The product add/edit form controller, composed from focused state, image,
 * status, load, and submit hooks.
 */
export function useProductForm() {
  const navigate = useNavigate()
  const { productId } = useParams()
  const isEditMode = Boolean(productId)

  const fields = useProductFormFields()
  const image = useProductFormImage()
  const status = useProductFormStatus(isEditMode)
  const storeMinStockLevel = useStoreMinStockLevel()

  useProductFormLoad({ isEditMode, productId, fields, image, status })

  const { inputChanged, brandSelectionChanged, tagSubmitted, tagRemoved } = createProductFormFieldActions(fields)
  const { productFormSubmitted } = useProductFormSubmit({
    isEditMode,
    productId,
    navigate,
    fields,
    image,
    status,
  })

  return {
    isEditMode,
    formData: fields.formData,
    tags: fields.tags,
    tagInput: fields.tagInput,
    setTagInput: fields.setTagInput,
    externalImageUrl: image.externalImageUrl,
    uploadedImageFile: image.uploadedImageFile,
    imagePreviewUrl: image.imagePreviewUrl,
    imageCheckStatus: image.imageCheckStatus,
    errorMessage: status.errorMessage,
    isLoadingProduct: status.isLoadingProduct,
    isCustomBrand: fields.isCustomBrand,
    saveStatus: status.saveStatus,
    storeMinStockLevel,
    inputChanged,
    brandSelectionChanged,
    tagSubmitted,
    tagRemoved,
    externalImageChanged: image.externalImageChanged,
    imageFileSelected: image.imageFileSelected,
    productFormSubmitted,
  }
}

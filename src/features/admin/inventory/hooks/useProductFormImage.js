import { useState } from 'react'
import { productImageUrlFallback } from '../../../catalog/index.js'
import { useProductFormImageCheck } from './useProductFormImageCheck.js'
import { useProductFormImageInput } from './useProductFormImageInput.js'

/**
 * Image concern for the product form: URL, uploaded file, preview, the derived
 * check status, and the two raw input handlers.
 */
export function useProductFormImage() {
  const [externalImageUrl, setExternalImageUrl] = useState('')
  const [uploadedImageFile, setUploadedImageFile] = useState(null)
  const [imagePreviewUrl, setImagePreviewUrl] = useState(productImageUrlFallback())

  const { imageCheckResult, setImageCheckResult, imageCheckStatus } = useProductFormImageCheck({
    externalImageUrl,
    uploadedImageFile,
  })
  const { externalImageChanged, imageFileSelected } = useProductFormImageInput({
    externalImageUrl,
    setExternalImageUrl,
    uploadedImageFile,
    setUploadedImageFile,
    setImagePreviewUrl,
  })

  return {
    externalImageUrl,
    setExternalImageUrl,
    uploadedImageFile,
    setUploadedImageFile,
    imagePreviewUrl,
    setImagePreviewUrl,
    imageCheckResult,
    setImageCheckResult,
    imageCheckStatus,
    externalImageChanged,
    imageFileSelected,
  }
}
